import type { SendingCounts } from '../Hq/standing'
import { canSignOutbound, fallbackAddress, sqlAppStore, transport } from '../Hq/service'
import { dailyCap, healthProblem } from '../Hq/standing'
import { domainOfAddress } from './senderDomains'
import { sqlRun } from './sqlRun'

/**
 * How a workspace's own mail, a campaign or an automation's email, leaves.
 *
 * It goes out the same way a connected app's does: signed with the domain's
 * key where it has one, and with CommsHQ's address as the envelope sender, so
 * a bounce comes back to the mailbox `ProcessReturnedMail` reads instead of to
 * the customer. `X-CommsHQ-Message` names the send, which is how a returned
 * message is matched to the one that caused it.
 */

export interface MarketingSender {
  domainId: number
  domain: string
  /** Where the workspace is, for the foot of its email. Null until it has said. */
  mailingAddress: string | null
  signing?: { domain: string, privateKey: string }
}

/** The verified domain an address sends from, with its signing key when DNS carries one. Null when it is not verified. */
export async function marketingSender(teamId: number, address: string): Promise<MarketingSender | null> {
  const domain = domainOfAddress(address)
  if (!domain)
    return null
  const row = (await sqlRun(
    'SELECT d.id, t.mailing_address, k.dkim_verified_at FROM sender_domains d JOIN teams t ON t.id = d.team_id LEFT JOIN sender_domain_keys k ON k.sender_domain_id = d.id WHERE d.team_id = ? AND d.domain = ? AND d.status = ? LIMIT 1',
    [teamId, domain, 'verified'],
  ))[0]
  if (!row)
    return null
  const domainId = Number(row.id)
  const privateKey = row.dkim_verified_at && canSignOutbound() ? await sqlAppStore.domainPrivateKey(domainId) : null
  return { domainId, domain, mailingAddress: row.mailing_address ? String(row.mailing_address) : null, ...(privateKey ? { signing: { domain, privateKey } } : {}) }
}

/** Said when marketing email is asked for before the workspace has an address to put in it. */
export const NEEDS_MAILING_ADDRESS = 'Marketing email has to say where it comes from. Add your postal address on the Settings page first'

export interface MarketingMessage {
  /** The public id of the row that records this send. */
  sendId: string
  from: { name: string, address: string }
  to: string
  replyTo?: string | null
  subject: string
  html: string
  text: string
  headers: Record<string, string>
  signing?: MarketingSender['signing']
}

export function sendMarketingMail(message: MarketingMessage): ReturnType<typeof transport> {
  return transport({
    from: message.from,
    to: [message.to],
    cc: [],
    bcc: [],
    replyTo: message.replyTo ? [message.replyTo] : [],
    subject: message.subject,
    html: message.html,
    text: message.text,
    // First, so a report that quotes only the start of the message still has it.
    headers: { 'X-CommsHQ-Message': message.sendId, ...message.headers },
    tag: 'marketing',
    signing: message.signing,
  }).catch((error: unknown) => ({ ok: false, error: error instanceof Error ? error.message : String(error) }))
}

/** Whether a mail server's refusal is final, rather than something a later try may get past. */
export function isPermanentRefusal(error: string | undefined): boolean {
  return /\b5\.\d{1,3}\.\d{1,3}\b/.test(error ?? '') || /(?:^|[^\d.])55[0-4](?:[ -]|$)/.test(error ?? '')
}

/** What a workspace's campaigns and automations have sent lately, and how it was received. */
export async function marketingCounts(teamId: number, at: Date = new Date()): Promise<Omit<SendingCounts, 'pausedReason'>> {
  const day = new Date(at.getTime() - 86_400_000).toISOString()
  const week = new Date(at.getTime() - 7 * 86_400_000).toISOString()
  const tally = (table: string, stamp: string, where: string): Promise<Record<string, unknown>[]> => sqlRun(
    `SELECT COALESCE(SUM(CASE WHEN ${stamp} >= ? THEN 1 ELSE 0 END), 0) AS last_day,
            COALESCE(SUM(CASE WHEN ${stamp} >= ? THEN 1 ELSE 0 END), 0) AS last_week,
            MIN(${stamp}) AS first_sent
       FROM ${table} WHERE team_id = ? AND ${stamp} IS NOT NULL AND ${where}`,
    [day, week, teamId],
  )
  const [campaigns, automations, returned] = await Promise.all([
    tally('campaign_sends', 'sent_at', `channel = 'email'`),
    // A step whose message was skipped is completed too, and sent nothing.
    tally('automation_step_runs', 'completed_at', `type = 'send_email' AND status = 'completed' AND CAST(output AS TEXT) LIKE '%sent%true%'`),
    sqlRun(
      `SELECT COALESCE(SUM(CASE WHEN reason = ? THEN 1 ELSE 0 END), 0) AS bounces,
              COALESCE(SUM(CASE WHEN reason = ? THEN 1 ELSE 0 END), 0) AS complaints
         FROM communication_suppressions WHERE team_id = ? AND channel = ? AND source = ? AND suppressed_at >= ?`,
      ['bounce', 'complaint', teamId, 'email', MARKETING_RETURN_SOURCE, week],
    ),
  ])
  const both = [campaigns[0] ?? {}, automations[0] ?? {}]
  const firsts = both.map(row => row.first_sent).filter(Boolean).map(value => new Date(value as string | Date).getTime()).filter(Number.isFinite)
  return {
    sentLastDay: both.reduce((sum, row) => sum + Number(row.last_day ?? 0), 0),
    sentLastWeek: both.reduce((sum, row) => sum + Number(row.last_week ?? 0), 0),
    bouncesLastWeek: Number(returned[0]?.bounces ?? 0),
    complaintsLastWeek: Number(returned[0]?.complaints ?? 0),
    firstSentAt: firsts.length > 0 ? new Date(Math.min(...firsts)).toISOString() : null,
  }
}

/** `source` of a suppression made by a campaign's or automation's returned mail. */
export const MARKETING_RETURN_SOURCE = 'returned_mail:marketing'

export interface MarketingStanding {
  /** Why nothing should go out until a person has looked, or null. */
  problem: string | null
  /** How many more recipients may be reached now. */
  room: number
}

/** The rules of `app/Hq/standing.ts`, applied to what a workspace sends itself. */
export async function marketingStanding(teamId: number, at: Date = new Date()): Promise<MarketingStanding> {
  const counts = await marketingCounts(teamId, at)
  const cap = dailyCap({ ownDomain: true, firstSentAt: counts.firstSentAt, now: at })
  return { problem: healthProblem(counts), room: Math.max(0, cap - counts.sentLastDay) }
}

export { fallbackAddress }
