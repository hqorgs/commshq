import { randomUUID } from 'node:crypto'
import { config } from '@stacksjs/config'
import { db } from '@stacksjs/database'
import { log } from '@stacksjs/logging'
import { Job } from '@stacksjs/queue'
import { withUnsubscribe } from '../Mail/unsubscribe'
import { messageHtml, readRunnableGraph, withCartLink, withSmsCartLink } from '../Support/automationGraph'
import type { RunnableStep } from '../Support/automationGraph'
import { automationStepKey } from '../Support/automationFlow'
import { verifiedSender } from '../Support/automationRunner'
import { runCart } from '../Support/commerceCarts'
import { contactTimezone } from '../Support/contactTimezone'
import { normalizedRecipient } from '../Support/deliveryPolicy'
import { consentAllows, quotaReason, releaseDelivery, reserveDelivery } from '../Support/emailDelivery'
import { isPermanentRefusal, marketingSender, marketingStanding, sendMarketingMail } from '../Support/marketingMail'
import { createPublicToken } from '../Support/signedToken'
import { publicUrl } from '../Support/publicUrl'
import { quietUntil, sendText, smsSegments } from '../Support/smsDelivery'

/**
 * Walk one run through the version it started on.
 *
 * The run is claimed first, by moving it to `running` only if it is `queued`
 * or `waiting`, so two workers handed the same run cannot both send. Every
 * way out of the job puts it in a state that says what happens next:
 *
 * - `waiting`: a wait step, or a failed send backing off, has an
 *   `available_at`. `ResumeAutomationRuns` hands it back when that passes.
 * - `queued`: ready to go on, for instance after its automation was paused
 *   part way and turned back on.
 * - `completed`, `cancelled` or `failed`: finished.
 *
 * The job never throws to be retried. A failed send is retried by the same
 * resume path, with its own backoff, and after the last attempt the step is
 * dead-lettered and the run fails, so the queue's retries and this cannot
 * both send the same email. A person can then have it sent again, or skipped:
 * see `ReplayDeadLetterAction`.
 *
 * A step is `running` only while its message is being handed over. One found
 * that way was left by a worker that died doing it, and may have been sent, so
 * it goes to a person rather than out a second time.
 *
 * A message that cannot go for a reason outside it, with the month's
 * allowance spent or the domain no longer verified, is held and looked at
 * again every hour, for up to `HOLD_DAYS`. That uses up none of its attempts.
 *
 * An email step needs the contact's email consent, and without it the run
 * ends. A text step needs a phone number and SMS consent, and without them
 * only that text is skipped. A text due inside quiet hours is held until they
 * end where the reader is.
 *
 * A run started for an abandoned cart reads the cart before each message:
 * once the cart is bought the run ends, and each email ends with a link
 * back to the cart.
 *
 * It replaced a job that marked every email step "accepted" without sending
 * it, and whose wait step, once due, waited again forever.
 */

interface AutomationPayload { runId: number, teamId: number }

/** Minutes between attempts at a failed send. Five attempts in all. */
export const SEND_BACKOFF_MINUTES = [5, 30, 120, 720]
export const MAX_SEND_ATTEMPTS = SEND_BACKOFF_MINUTES.length + 1

/** How often a held message is looked at again, and how long before it is given up on. */
export const HOLD_RECHECK_MINUTES = 60
export const HOLD_DAYS = 14

/** Long enough to outlive any inbox it sits in, as for campaigns. */
const UNSUBSCRIBE_LINK_TTL_MS = 400 * 24 * 60 * 60 * 1000

type Outcome = Record<string, unknown>

function nowIso(): string {
  return new Date().toISOString()
}

async function setRun(runId: number, teamId: number, values: Record<string, unknown>): Promise<void> {
  await db.updateTable('automation_runs' as any).set({ ...values, updated_at: nowIso() } as any)
    .where('id' as any, '=', runId).where('team_id' as any, '=', teamId).execute()
}

async function setStep(stepId: number, teamId: number, values: Record<string, unknown>): Promise<void> {
  await db.updateTable('automation_step_runs' as any).set({ ...values, updated_at: nowIso() } as any)
    .where('id' as any, '=', stepId).where('team_id' as any, '=', teamId).execute()
}

async function automationStatus(teamId: number, automationId: number): Promise<string | null> {
  const row = await db.selectFrom('automations' as any).select(['status'] as any)
    .where('id' as any, '=', automationId).where('team_id' as any, '=', teamId).executeTakeFirst() as { status: string } | undefined
  return row ? String(row.status) : null
}

/** Stop a run for good, along with any step that was still to happen. */
async function finish(runId: number, teamId: number, status: 'completed' | 'cancelled' | 'failed', error: string | null): Promise<void> {
  if (status !== 'completed') {
    await db.updateTable('automation_step_runs' as any).set({ status: 'cancelled', updated_at: nowIso() } as any)
      .where('automation_run_id' as any, '=', runId).where('team_id' as any, '=', teamId)
      .where('status' as any, 'in', ['queued', 'waiting', 'failed', 'running']).execute()
  }
  await setRun(runId, teamId, { status, error, finished_at: nowIso(), current_node_id: null })
}

/** The cart a run was started for, from its stored context, or 0. */
export function contextCartId(context: unknown): number {
  let doc: unknown = context
  if (typeof context === 'string') {
    try {
      doc = JSON.parse(context)
    }
    catch {
      return 0
    }
  }
  const id = doc && typeof doc === 'object' ? Number((doc as { cartId?: unknown }).cartId) : 0
  return Number.isInteger(id) && id > 0 ? id : 0
}

type SendResult =
  | { outcome: 'sent', messageId: string | null, segments?: number }
  /** Not the message's fault, and it may pass: ask again later. */
  | { outcome: 'held', reason: string }
  | { outcome: 'retry' | 'rejected' | 'unknown', error: string }

async function sendEmail(teamId: number, contact: { id: number, email: string }, senderIdentityId: number, step: Extract<RunnableStep, { type: 'send_email' }>, cartUrl: string | null, sendId: string): Promise<SendResult> {
  const identity = await verifiedSender(teamId, senderIdentityId)
  const sender = identity ? await marketingSender(teamId, identity.address) : null
  if (!identity || !sender)
    return { outcome: 'held', reason: 'The sender is no longer verified, or its domain is not' }
  const standing = await marketingStanding(teamId)
  if (standing.problem)
    return { outcome: 'held', reason: `Sending is paused to protect delivery: ${standing.problem}` }
  if (standing.room === 0)
    return { outcome: 'held', reason: 'A new sending domain can reach a limited number of people a day' }
  if (!await reserveDelivery(teamId, 'email', 1))
    return { outcome: 'held', reason: quotaReason('email') }

  const token = createPublicToken({ teamId, contactId: contact.id, channel: 'email', purpose: 'unsubscribe', expiresAt: Date.now() + UNSUBSCRIBE_LINK_TTL_MS }, String(config.app.key))
  const message = withCartLink(messageHtml(step.config.body), step.config.body, cartUrl)
  const body = withUnsubscribe(message.html, message.text, publicUrl(`/unsubscribe/${token}`), sender.mailingAddress)
  const result = await sendMarketingMail({
    sendId,
    from: { name: identity.name || identity.address, address: identity.address },
    to: contact.email,
    replyTo: identity.replyTo,
    subject: step.config.subject,
    html: body.html,
    text: body.text,
    headers: body.headers,
    signing: sender.signing,
  })
  if (result.ok)
    return { outcome: 'sent', messageId: result.messageId ?? null }
  await releaseDelivery(teamId, 'email', 1)
  return { outcome: isPermanentRefusal(result.error) ? 'rejected' : 'retry', error: result.error || 'The mail server rejected the message' }
}

async function sendSmsStep(teamId: number, phone: string, step: Extract<RunnableStep, { type: 'send_sms' }>, cartUrl: string | null, sendId: string): Promise<SendResult> {
  const body = withSmsCartLink(step.config.body, cartUrl)
  const segments = smsSegments(body)
  if (!await reserveDelivery(teamId, 'sms', segments))
    return { outcome: 'held', reason: quotaReason('sms') }
  const result = await sendText(phone, body, sendId)
  if (result.outcome === 'sent')
    return { ...result, segments }
  // One the provider may have taken keeps its allowance: it may be billed.
  if (result.outcome !== 'unknown')
    await releaseDelivery(teamId, 'sms', segments)
  return result
}

/** Give up on a step: put it in front of a person, and end the run. */
async function deadLetter(run: { id: number, teamId: number, automationId: number }, step: { id: number, nodeId: string, attempts: number }, errorClass: string, message: string): Promise<void> {
  await setStep(step.id, run.teamId, { status: 'dead_lettered', error: message })
  await db.insertInto('automation_dead_letters' as any).values({
    team_id: run.teamId,
    automation_id: run.automationId,
    automation_run_id: run.id,
    automation_step_run_id: step.id,
    uuid: randomUUID(),
    node_id: step.nodeId,
    payload: JSON.stringify({ runId: run.id, nodeId: step.nodeId }),
    error_class: errorClass,
    error_message: message,
    attempts: step.attempts,
    status: 'open',
    created_at: nowIso(),
    updated_at: nowIso(),
  } as any).execute()
  await finish(run.id, run.teamId, 'failed', `Step ${step.nodeId} could not be sent: ${message}`.slice(0, 2000))
}

export default new Job({
  name: 'ProcessAutomationRun',
  description: 'Walks one automation run through its published version, sending its emails',
  queue: 'automations',
  tries: 1,

  async handle(payload: AutomationPayload): Promise<Outcome> {
    const teamId = Number(payload.teamId)
    const runId = Number(payload.runId)

    const claimed = await db.updateTable('automation_runs' as any).set({ status: 'running', updated_at: nowIso() } as any)
      .where('id' as any, '=', runId).where('team_id' as any, '=', teamId)
      .where('status' as any, 'in', ['queued', 'waiting'])
      .executeTakeFirst() as { numUpdatedRows?: bigint | number }
    if (Number(claimed?.numUpdatedRows ?? 0) !== 1)
      return { skipped: 'not ready, or another worker has it' }

    const run = await db.selectFrom('automation_runs' as any).selectAll()
      .where('id' as any, '=', runId).where('team_id' as any, '=', teamId).executeTakeFirst() as any
    const automationId = Number(run.automation_id)

    const status = await automationStatus(teamId, automationId)
    if (status === null || status === 'archived') {
      await finish(runId, teamId, 'cancelled', 'The automation was archived')
      return { cancelled: 'archived' }
    }
    if (status !== 'active') {
      // Paused: hand it back untouched. It goes on when the automation does.
      await setRun(runId, teamId, { status: 'queued' })
      return { paused: true }
    }

    const version = await db.selectFrom('automation_versions' as any).select(['graph'] as any)
      .where('team_id' as any, '=', teamId).where('automation_id' as any, '=', automationId)
      .where('version' as any, '=', Number(run.version)).executeTakeFirst() as { graph: string } | undefined
    const { graph, error } = readRunnableGraph(version?.graph)
    if (!version || !graph) {
      await finish(runId, teamId, 'failed', version ? `The published version cannot run: ${error}` : 'The published version was not found')
      return { failed: 'version' }
    }

    const contact = await db.selectFrom('contacts' as any).select(['id', 'email', 'phone', 'status', 'properties'] as any)
      .where('id' as any, '=', Number(run.subject_id)).where('team_id' as any, '=', teamId)
      .executeTakeFirst() as { id: number, email: string | null, phone: string | null, status: string, properties: unknown } | undefined
    if (!contact) {
      await finish(runId, teamId, 'cancelled', 'The contact no longer exists')
      return { cancelled: 'contact' }
    }

    if (!run.started_at)
      await setRun(runId, teamId, { status: 'running', started_at: nowIso() })

    const cartId = contextCartId(run.context)

    for (const step of graph.steps) {
      const existing = await db.selectFrom('automation_step_runs' as any).selectAll()
        .where('automation_run_id' as any, '=', runId).where('team_id' as any, '=', teamId)
        .where('node_id' as any, '=', step.id).executeTakeFirst() as any
      if (existing && existing.status === 'completed')
        continue

      const due = !existing?.available_at || new Date(existing.available_at).getTime() <= Date.now()
      if (existing && !due) {
        await setRun(runId, teamId, { status: 'waiting', current_node_id: step.id })
        return { waiting: step.id }
      }

      let stepId = existing ? Number(existing.id) : 0
      let stepUuid = String(existing?.uuid ?? '')
      if (existing?.status === 'running' && step.type !== 'delay') {
        await deadLetter({ id: runId, teamId, automationId }, { id: stepId, nodeId: step.id, attempts: Number(existing.attempt ?? 1) }, 'UnknownOutcome', 'Sending was interrupted, so this message may or may not have arrived')
        return { review: step.id }
      }
      if (!existing) {
        const now = nowIso()
        stepUuid = randomUUID()
        const waitUntil = step.type === 'delay' ? new Date(Date.now() + step.config.seconds * 1000).toISOString() : null
        await db.insertInto('automation_step_runs' as any).values({
          team_id: teamId,
          automation_run_id: runId,
          uuid: stepUuid,
          node_id: step.id,
          type: step.type,
          status: step.type === 'delay' ? 'waiting' : 'queued',
          attempt: 1,
          idempotency_key: automationStepKey(runId, Number(run.version), step.id),
          input: JSON.stringify(step.config),
          available_at: waitUntil,
          started_at: now,
          created_at: now,
          updated_at: now,
        } as any).execute()
        const created = await db.selectFrom('automation_step_runs' as any).select(['id'] as any)
          .where('idempotency_key' as any, '=', automationStepKey(runId, Number(run.version), step.id)).executeTakeFirst() as { id: number }
        stepId = Number(created.id)

        if (step.type === 'delay') {
          await setRun(runId, teamId, { status: 'waiting', current_node_id: step.id })
          return { waiting: step.id, until: waitUntil }
        }
      }

      if (step.type === 'delay') {
        // Due: the wait is over.
        await setStep(stepId, teamId, { status: 'completed', completed_at: nowIso(), output: JSON.stringify({ waited: true }) })
        continue
      }

      // Re-read before each send: a pause or archive takes effect between messages.
      const current = await automationStatus(teamId, automationId)
      if (current !== 'active') {
        if (current === 'archived' || current === null) {
          await finish(runId, teamId, 'cancelled', 'The automation was archived')
          return { cancelled: 'archived' }
        }
        await setRun(runId, teamId, { status: 'queued', current_node_id: step.id })
        return { paused: true }
      }

      // A cart reminder stops once the cart is bought, or gone.
      let cartUrl: string | null = null
      if (cartId) {
        const cart = await runCart(teamId, cartId)
        if (!cart || cart.status === 'completed' || cart.status === 'recovered') {
          await setStep(stepId, teamId, { status: 'cancelled', output: JSON.stringify({ skipped: 'cart bought' }) })
          await finish(runId, teamId, 'cancelled', cart ? 'The cart was bought' : 'The cart no longer exists')
          return { cancelled: 'cart' }
        }
        cartUrl = cart.recoveryUrl
      }

      const address = String(contact.email ?? '').trim().toLowerCase()
      const phone = normalizedRecipient('sms', String(contact.phone ?? ''))

      if (step.type === 'send_email' && (contact.status !== 'active' || !address || !await consentAllows(teamId, 'email', address))) {
        // Email is what these journeys are mostly made of: someone who has
        // left the list leaves the journey.
        await setStep(stepId, teamId, { status: 'cancelled', output: JSON.stringify({ skipped: 'no consent' }) })
        await finish(runId, teamId, 'cancelled', 'The contact no longer consents to email')
        return { cancelled: 'consent' }
      }

      if (step.type === 'send_sms') {
        if (contact.status !== 'active' || !phone || !await consentAllows(teamId, 'sms', phone)) {
          // A text is skipped, not the journey: most people on an email list
          // never gave a number, or never agreed to texts.
          await setStep(stepId, teamId, { status: 'completed', completed_at: nowIso(), output: JSON.stringify({ skipped: phone ? 'no sms consent' : 'no phone number' }) })
          continue
        }
        const morning = quietUntil(contactTimezone(contact.properties))
        if (morning) {
          const later = morning.toISOString()
          await setStep(stepId, teamId, { status: 'waiting', available_at: later, output: JSON.stringify({ held: 'quiet hours' }) })
          await setRun(runId, teamId, { status: 'waiting', current_node_id: step.id })
          return { quietHours: step.id, until: later }
        }
      }

      await setStep(stepId, teamId, { status: 'running', error: null })
      await setRun(runId, teamId, { current_node_id: step.id })
      const result = step.type === 'send_sms'
        ? await sendSmsStep(teamId, phone, step, cartUrl, stepUuid)
        : await sendEmail(teamId, { id: Number(contact.id), email: address }, graph.senderIdentityId, step, cartUrl, stepUuid)

      if (result.outcome === 'sent') {
        await setStep(stepId, teamId, { status: 'completed', completed_at: nowIso(), available_at: null, output: JSON.stringify({ sent: true, messageId: result.messageId, ...(result.segments ? { segments: result.segments } : {}) }) })
        continue
      }

      const attempt = Number(existing?.attempt ?? 1)
      if (result.outcome === 'held') {
        const since = new Date(existing?.started_at ?? Date.now()).getTime()
        if (Date.now() - since > HOLD_DAYS * 86_400_000) {
          await deadLetter({ id: runId, teamId, automationId }, { id: stepId, nodeId: step.id, attempts: attempt }, 'HeldTooLong', result.reason)
          return { failed: step.id }
        }
        const later = new Date(Date.now() + HOLD_RECHECK_MINUTES * 60_000).toISOString()
        await setStep(stepId, teamId, { status: 'waiting', error: result.reason, available_at: later })
        await setRun(runId, teamId, { status: 'waiting', current_node_id: step.id })
        return { held: step.id, reason: result.reason, until: later }
      }

      const message = result.error.slice(0, 2000)
      log.error(`[automation] run ${runId} step ${step.id} attempt ${attempt}: ${result.outcome}: ${message}`)
      if (result.outcome !== 'retry' || attempt >= MAX_SEND_ATTEMPTS) {
        const kind = { unknown: 'UnknownOutcome', rejected: 'Rejected', retry: 'AttemptsExhausted' }[result.outcome]
        await deadLetter({ id: runId, teamId, automationId }, { id: stepId, nodeId: step.id, attempts: attempt }, kind, message)
        return { failed: step.id }
      }

      const retryAt = new Date(Date.now() + SEND_BACKOFF_MINUTES[attempt - 1]! * 60_000).toISOString()
      await setStep(stepId, teamId, { status: 'failed', error: message, attempt: attempt + 1, available_at: retryAt })
      await setRun(runId, teamId, { status: 'waiting', current_node_id: step.id })
      return { retrying: step.id, at: retryAt }
    }

    await finish(runId, teamId, 'completed', null)
    return { completed: true }
  },
})
