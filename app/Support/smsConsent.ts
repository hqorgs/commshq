import { classifySmsIntent } from '@stacksjs/sms'
import { ensureSuppressed } from './consentLedger'
import { sqlRun } from './sqlRun'
import { randomUUID } from 'node:crypto'

/**
 * STOP, START and YES.
 *
 * Every workspace texts from one number, so a reply names no workspace. STOP
 * reaches all that have texted the person, which is also what the carrier
 * does with it. START and YES answer only what is waiting for them: a request
 * that has not been confirmed, or an earlier STOP.
 */

/** Words US carriers also take for stop, beside the framework's own list in every language it has. */
const MORE_OPT_OUT = ['REVOKE', 'OPTOUT']

/** What a text asks for. "Stop." and "STOP!" are as plain as "STOP". */
export function smsIntent(body: string): ReturnType<typeof classifySmsIntent> {
  // Around a word only: "Stop." is a stop, "End-to-end?" is not an END.
  const words = body.split(/\s+/).map(word => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}\p{M}]+$/gu, '')).filter(Boolean).join(' ')
  const read = classifySmsIntent(words)
  if (read.intent !== 'message')
    return read
  const keyword = words.split(/\s+/, 1)[0]!.toUpperCase()
  return MORE_OPT_OUT.includes(keyword) ? { intent: 'opt-out', keyword } : read
}

/** The workspaces a number has any consent history with, which is every one that may have texted it. */
export async function teamsThatText(phone: string): Promise<number[]> {
  return (await sqlRun('SELECT DISTINCT team_id FROM consent_events WHERE channel = ? AND recipient = ?', ['sms', phone])).map(row => Number(row.team_id))
}

async function append(teamId: number, phone: string, action: 'revoked' | 'granted', eventId: string, keyword: string): Promise<void> {
  const at = new Date().toISOString()
  await sqlRun(
    'INSERT INTO consent_events (uuid, team_id, recipient, channel, action, purpose, source, policy_version, idempotency_key, proof, occurred_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (team_id, idempotency_key) DO NOTHING',
    [randomUUID(), teamId, phone, 'sms', action, 'marketing', 'twilio_inbound', '1.0', `twilio:${eventId}:consent`, JSON.stringify({ eventId, keyword }), at, at, at],
  )
}

export async function smsOptOut(teamId: number, phone: string, eventId: string, keyword: string): Promise<void> {
  await ensureSuppressed({ teamId, channel: 'sms', recipient: phone, source: `twilio:${keyword}` })
  await append(teamId, phone, 'revoked', eventId, keyword)
}

/** Answers whether anything was waiting for the yes. */
export async function smsOptIn(teamId: number, phone: string, eventId: string, keyword: string): Promise<boolean> {
  const latest = (await sqlRun('SELECT action FROM consent_events WHERE team_id = ? AND channel = ? AND recipient = ? ORDER BY occurred_at DESC, id DESC LIMIT 1', [teamId, 'sms', phone]))[0]
  const suppression = (await sqlRun('SELECT id, reason, source FROM communication_suppressions WHERE team_id = ? AND channel = ? AND recipient = ? AND lifted_at IS NULL LIMIT 1', [teamId, 'sms', phone]))[0]
  if (suppression && !['unsubscribe', 'carrier'].includes(String(suppression.reason)))
    return false
  const asked = String(latest?.action) === 'requested'
  const stopped = !!suppression && String(suppression.source).startsWith('twilio:')
  if (!asked && !stopped)
    return false
  const at = new Date().toISOString()
  if (suppression)
    await sqlRun('UPDATE communication_suppressions SET lifted_at = ?, updated_at = ? WHERE id = ?', [at, at, Number(suppression.id)])
  await append(teamId, phone, 'granted', eventId, keyword)
  return true
}

/** Carrier errors after which a number can never be reached, by Twilio's code. */
const UNREACHABLE = new Set(['21211', '21614', '30005', '30006'])

/** Record what the carrier said became of a text. `ref` is the public id of the send or step it was for. */
export async function recordTextStatus(input: { ref: string, status: string, errorCode: string, to: string }): Promise<boolean> {
  const at = new Date().toISOString()
  const send = (await sqlRun('SELECT id, team_id FROM campaign_sends WHERE uuid = ? AND channel = ? LIMIT 1', [input.ref, 'sms']))[0]
  const owner = send ?? (await sqlRun('SELECT team_id FROM automation_step_runs WHERE uuid = ? AND type = ? LIMIT 1', [input.ref, 'send_sms']))[0]
  if (!owner)
    return false
  const failed = ['failed', 'undelivered'].includes(input.status)
  if (send && input.status === 'delivered') {
    await sqlRun('UPDATE campaign_sends SET status = ?, delivered_at = ?, updated_at = ? WHERE id = ? AND status IN (?, ?)', ['delivered', at, at, Number(send.id), 'sending', 'sent'])
  }
  else if (send && failed) {
    await sqlRun('UPDATE campaign_sends SET status = ?, error = ?, failed_at = ?, updated_at = ? WHERE id = ? AND status IN (?, ?)', ['undelivered', `The carrier did not deliver it${input.errorCode ? ` (${input.errorCode})` : ''}`, at, at, Number(send.id), 'sending', 'sent'])
  }
  if (failed && input.to) {
    // 21610: they told the carrier to stop, whatever reached us of it.
    if (input.errorCode === '21610')
      await ensureSuppressed({ teamId: Number(owner.team_id), channel: 'sms', recipient: input.to, source: 'twilio:STOP' })
    else if (UNREACHABLE.has(input.errorCode))
      await ensureSuppressed({ teamId: Number(owner.team_id), channel: 'sms', recipient: input.to, reason: 'carrier', source: `twilio_status:${input.errorCode}` })
  }
  return true
}
