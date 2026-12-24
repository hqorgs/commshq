import type { ConsentRecord } from './deliveryPolicy'
import { canDeliver } from './deliveryPolicy'
import { sqlRun } from './sqlRun'
import { meterRemaining, releaseMeter, reserveMeter } from './usagePeriods'

/**
 * The checks every outbound marketing message passes, shared by the campaign
 * sender and the automation runner so the rules cannot drift.
 */

type Channel = 'email' | 'sms'

/**
 * Which of these addresses may be written to: not suppressed, and the last
 * decision recorded for them was a yes (`deliveryPolicy.canDeliver`). No
 * entry at all is no consent.
 *
 * Read together, so a batch of a hundred costs two statements and not two
 * hundred.
 */
export async function consentingRecipients(teamId: number, channel: Channel, recipients: string[]): Promise<Set<string>> {
  const asked = [...new Set(recipients.filter(Boolean))]
  if (asked.length === 0)
    return new Set()
  const marks = asked.map(() => '?').join(', ')
  const suppressed = new Set((await sqlRun(
    `SELECT recipient FROM communication_suppressions WHERE team_id = ? AND channel = ? AND lifted_at IS NULL AND recipient IN (${marks})`,
    [teamId, channel, ...asked],
  )).map(row => String(row.recipient)))
  const history = new Map<string, ConsentRecord[]>()
  // By id as well, so of two entries made in the same instant the later one counts.
  const events = await sqlRun(
    `SELECT recipient, action, occurred_at FROM consent_events WHERE team_id = ? AND channel = ? AND recipient IN (${marks}) ORDER BY occurred_at DESC, id DESC`,
    [teamId, channel, ...asked],
  )
  for (const event of events) {
    const recipient = String(event.recipient)
    history.set(recipient, [...history.get(recipient) ?? [], { action: String(event.action), occurredAt: event.occurred_at as string | Date }])
  }
  return new Set(asked.filter(recipient => !suppressed.has(recipient) && canDeliver(null, history.get(recipient) ?? [])))
}

export async function consentAllows(teamId: number, channel: Channel, recipient: string): Promise<boolean> {
  return (await consentingRecipients(teamId, channel, [recipient])).has(recipient)
}

const METERS = { email: 'emails', sms: 'sms_segments' } as const

/** Take a message out of the month's allowance: one for an email, its segments for a text. */
export function reserveDelivery(teamId: number, channel: Channel, quantity: number): Promise<boolean> {
  return reserveMeter(sqlRun, teamId, METERS[channel], quantity)
}

/** Give an allowance back for a message that did not go out. */
export function releaseDelivery(teamId: number, channel: Channel, quantity: number): Promise<void> {
  return releaseMeter(sqlRun, teamId, METERS[channel], quantity)
}

/** What is left of the month's allowance for a channel. `null` is no limit. */
export function remainingAllowance(teamId: number, channel: Channel): Promise<number | null> {
  return meterRemaining(sqlRun, teamId, METERS[channel])
}

/** Why nothing more can go out this month, for the person who has to act on it. */
export function quotaReason(channel: Channel): string {
  return channel === 'sms'
    ? 'This workspace has no text allowance left this month'
    : 'This workspace has used its email allowance for this month'
}
