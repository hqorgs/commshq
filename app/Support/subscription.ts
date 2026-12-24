import { config } from '@stacksjs/config'
import { job } from '@stacksjs/queue'
import Contact from '../Models/Contact'
import { buildConfirmationMessage } from '../Mail/ConfirmSubscription'
import { joinAudience, leaveAudiences } from './audienceMembership'
import { startAutomations } from './automationRunner'
import type { ConsentChannel } from './consentLedger'
import { appendConsentOnce, consentIdempotencyKey, consentStateMatches, ensureSuppressed, findActiveSuppression, findConsentByKey, findLatestConsent } from './consentLedger'
import { normalizedRecipient } from './deliveryPolicy'
import { formSender } from './formSender'
import type { FormSettings } from './formSettings'
import { publicUrl } from './publicUrl'
import { createPublicToken } from './signedToken'

/**
 * Joining and leaving, for every public way in and out: a signup form, a
 * confirmation link, an unsubscribe link and the preference page. One set of
 * rules, so no two of them can disagree about whether somebody is subscribed.
 */

const CONFIRM_LINK_TTL_MS = 48 * 60 * 60 * 1000

/**
 * Suppressions the person themself may undo by confirming: they left, or an
 * address that bounced is receiving again, which the click proves. One made
 * by a spam complaint, a legal request or by hand stays until somebody at the
 * workspace lifts it.
 */
const PERSON_MAY_LIFT = new Set(['unsubscribe', 'bounce', 'carrier'])

export function personMayLift(suppression: { reason?: unknown } | null): boolean {
  return !suppression || PERSON_MAY_LIFT.has(String(suppression.reason))
}

/** The columns read here, as a model or a row carries them. */
interface ContactRow { id: unknown, email?: unknown, phone?: unknown }
interface FormRow { id: unknown, audience_id?: unknown }

/** Where a contact is written to on a channel, in the form it is stored and compared in. Empty when nowhere. */
export function contactAddress(contact: { email?: unknown, phone?: unknown }, channel: ConsentChannel): string {
  return normalizedRecipient(channel, String((channel === 'sms' ? contact.phone : contact.email) ?? ''))
}

/** Whether an address has said no and has not said yes since. A signup for it has to be confirmed. */
export async function hasLeft(teamId: number, channel: ConsentChannel, recipient: string): Promise<boolean> {
  const [suppression, latest] = await Promise.all([findActiveSuppression(teamId, channel, recipient), findLatestConsent(teamId, channel, recipient)])
  return !!suppression || ['revoked', 'suppressed'].includes(String(latest?.action))
}

/** Send the message whose link confirms an email address. `key` is the request it answers, so one request sends one. */
export async function sendConfirmation(input: { teamId: number, contactId: number, email: string, key: string, form?: { id: number, settings: FormSettings } }): Promise<void> {
  const { teamId, form } = input
  const token = createPublicToken({
    teamId,
    contactId: input.contactId,
    channel: 'email',
    purpose: 'confirm',
    ...(form ? { formId: form.id } : {}),
    expiresAt: Date.now() + CONFIRM_LINK_TTL_MS,
  }, String(config.app.key))
  const sender = await formSender(teamId, form?.settings.senderIdentityId)
  const message = buildConfirmationMessage(input.email, publicUrl(`/confirm/${token}`), { listName: form?.settings.listName, ...sender })
  // A form made for a connected app, with no sender chosen in the dashboard:
  // the confirmation comes from the app's own address, signed with its
  // domain's key, which only the job that sends it reads.
  const forApp = sender ? undefined : form?.settings.connectedApp
  await (forApp ? job('SendAppMail', { message, teamId, appId: forApp }) : job('SendEmail', { message }))
    .withIdempotencyKey(`confirmation:${input.key}`)
    .onQueue('emails')
    .dispatch()
}

/**
 * Record a yes from a signed link. Answers false when the address is held
 * back for a reason its owner cannot lift, and nothing was changed.
 */
export async function confirmOptIn(input: { teamId: number, contact: ContactRow, channel: ConsentChannel, token: string, form: FormRow | null | undefined }): Promise<boolean> {
  const { teamId, contact, channel, form } = input
  const contactId = Number(contact.id)
  const recipient = contactAddress(contact, channel)
  if (!recipient)
    return false
  const key = confirmationKey(input.token, channel)
  if (await findConsentByKey(teamId, key))
    return true

  const suppression = await findActiveSuppression(teamId, channel, recipient)
  if (!personMayLift(suppression))
    return false
  if (suppression)
    await CommunicationSuppression.forceUpdate(suppression.id, { liftedAt: new Date().toISOString() })
  await Contact.forceUpdate(contactId, { status: 'active' })
  if (form)
    await joinAudience(teamId, form.audience_id ? Number(form.audience_id) : null, contactId, 'active')
  await appendConsentOnce({ teamId, recipient, channel, action: 'confirmed', source: 'double_opt_in', idempotencyKey: key, proof: JSON.stringify({ tokenPurpose: 'confirm', formId: form ? Number(form.id) : undefined }) })
  // A confirmed email subscriber is who `subscriber_joined` automations wait for.
  if (channel === 'email')
    await startAutomations(teamId, 'subscriber_joined', contactId)
  return true
}

export function confirmationKey(token: string, channel: ConsentChannel): string {
  return consentIdempotencyKey({ scope: 'confirm', token, channel, action: 'confirmed' })
}

/** Record a no from a signed link. Leaving by email leaves every list; the contact stays, marked as gone. */
export async function optOut(input: { teamId: number, contact: ContactRow, channel: ConsentChannel, token: string, source: 'one_click' | 'preference_center' }): Promise<void> {
  const { teamId, contact, channel, source, token } = input
  const recipient = contactAddress(contact, channel)
  if (!recipient)
    return
  const [suppression, latest] = await Promise.all([findActiveSuppression(teamId, channel, recipient), findLatestConsent(teamId, channel, recipient)])
  await ensureSuppressed({ teamId, recipient, channel, source })
  if (!suppression || !consentStateMatches(latest, 'revoked', source)) {
    await appendConsentOnce({
      teamId,
      recipient,
      channel,
      action: 'revoked',
      source,
      idempotencyKey: consentIdempotencyKey({ scope: source === 'one_click' ? 'unsubscribe' : 'preferences', token, channel, action: 'revoked', predecessorId: latest?.id }),
      proof: JSON.stringify({ signedLink: true }),
    })
  }
  if (channel === 'email') {
    await Contact.forceUpdate(Number(contact.id), { status: 'unsubscribed' })
    await leaveAudiences(teamId, Number(contact.id))
  }
}
