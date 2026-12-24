import { createHash, randomUUID } from 'node:crypto'
import { deliveryIdempotencyKey } from '@stacksjs/newsletter'
import { normalizedRecipient } from './deliveryPolicy'
import { jsonDocument } from './jsonDocument'
import { segmentDefinitions, segmentSql } from './segments'
import { JSON_PARAM, sqlRun } from './sqlRun'

/**
 * What a campaign's sender keeps in the database: who it is for, and what
 * became of each message.
 *
 * `campaign_recipients` is the list, written once. A row is `queued` until its
 * message is settled, and `scheduled_at` says when it is next due, which is
 * how a text waits for the morning and a failed email waits to be retried
 * without holding up anybody else.
 *
 * `campaign_sends` is the record of one address being written to. Its
 * idempotency key is unique for the campaign and address, and moving it to
 * `sending` is the claim: only one worker can, so two jobs for one campaign
 * cannot both send a message.
 */

export type Channel = 'email' | 'sms'

export interface CampaignRecord {
  id: number
  teamId: number
  channel: Channel
  status: string
  subject: string
  text: string
  template: string
  fromName: string
  fromAddress: string
  replyTo: string | null
  timezone: string
  audienceId: number | undefined
  segmentId: number | undefined
  scheduledAt: Date | null
  snapshotAt: Date | null
}

export const iso = (at: Date | number = Date.now()): string => new Date(at).toISOString()

function dateOf(value: unknown): Date | null {
  if (!value)
    return null
  const date = new Date(value as string | Date)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * The audience a campaign is for, from its segment definition. A newsletter
 * goes to the people who signed up for it, not to every contact the workspace
 * has ever collected; with no audience it goes to every active contact.
 */
export function campaignAudienceId(segmentDefinition: unknown): number | undefined {
  return targetId(jsonDocument(segmentDefinition).audienceId)
}

/** The segment a campaign is for instead, whose people are worked out as it starts. */
export function campaignSegmentId(segmentDefinition: unknown): number | undefined {
  return targetId(jsonDocument(segmentDefinition).segmentId)
}

function targetId(value: unknown): number | undefined {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : undefined
}

export async function findCampaign(teamId: number, campaignId: number): Promise<CampaignRecord | null> {
  const row = (await sqlRun('SELECT * FROM campaigns WHERE id = ? AND team_id = ?', [campaignId, teamId]))[0]
  if (!row)
    return null
  return {
    id: Number(row.id),
    teamId: Number(row.team_id),
    channel: row.type === 'sms' ? 'sms' : 'email',
    status: String(row.status),
    subject: String(row.subject ?? ''),
    text: String(row.text ?? ''),
    template: String(row.template ?? ''),
    fromName: String(row.from_name ?? ''),
    fromAddress: String(row.from_address ?? '').trim(),
    replyTo: row.reply_to ? String(row.reply_to) : null,
    timezone: String(row.timezone || 'UTC'),
    audienceId: campaignAudienceId(row.segment_definition),
    segmentId: campaignSegmentId(row.segment_definition),
    scheduledAt: dateOf(row.scheduled_at),
    snapshotAt: dateOf(row.snapshot_at),
  }
}

/**
 * Move a campaign from one of `from` to `to`, in one statement, so a pause
 * pressed while a job is finishing is never overwritten. False when it was in
 * none of them.
 */
export async function moveCampaign(teamId: number, campaignId: number, from: string[], to: string, values: { reason?: string | null, resumeAt?: string | null, sentAt?: string, sentCount?: number } = {}): Promise<boolean> {
  const more = Object.entries({ sent_at: values.sentAt, sent_count: values.sentCount }).filter(([, value]) => value !== undefined)
  const rows = await sqlRun(
    `UPDATE campaigns SET status = ?, status_reason = ?, resume_at = ?, ${more.map(([column]) => `${column} = ?, `).join('')}updated_at = ?
      WHERE id = ? AND team_id = ? AND status IN (${from.map(() => '?').join(', ')}) RETURNING id`,
    [to, values.reason?.slice(0, 500) ?? null, values.resumeAt ?? null, ...more.map(([, value]) => value), iso(), campaignId, teamId, ...from],
  )
  return rows.length > 0
}

const PAGE = 500

type Target = Pick<CampaignRecord, 'teamId' | 'channel' | 'audienceId' | 'segmentId'>

async function audienceQuery(campaign: Target): Promise<{ from: string, params: unknown[] }> {
  const address = campaign.channel === 'sms' ? 'c.phone' : 'c.email'
  const member = campaign.audienceId
    ? ' AND EXISTS (SELECT 1 FROM audience_memberships m WHERE m.team_id = c.team_id AND m.contact_id = c.id AND m.audience_id = ? AND m.status = ?)'
    : ''
  // A segment that is gone, or has no rules, is nobody: never everybody.
  const segment = campaign.segmentId
    ? segmentSql(campaign.teamId, (await segmentDefinitions(campaign.teamId, [campaign.segmentId])).get(campaign.segmentId) ?? null)
    : null
  return {
    from: `FROM contacts c WHERE c.team_id = ? AND c.status = ? AND ${address} IS NOT NULL AND ${address} <> ?${member}${segment ? ` AND ${segment.sql}` : ''}`,
    params: [campaign.teamId, 'active', '', ...(campaign.audienceId ? [campaign.audienceId, 'active'] : []), ...(segment?.params ?? [])],
  }
}

/** How many people a campaign would go to now, before consent is checked. */
export async function countAudience(campaign: Target): Promise<number> {
  const { from, params } = await audienceQuery(campaign)
  return Number((await sqlRun(`SELECT COUNT(*) AS total ${from}`, params))[0]?.total ?? 0)
}

/**
 * Write down who a campaign goes to, once.
 *
 * Read in pages by id and added a page at a time, so a large audience is
 * neither held in memory nor written a row at a time. A pass that dies part
 * way is run again from the start and adds only who is missing;
 * `snapshot_at` is set when every page is in, and nothing is sent before it.
 */
export async function snapshotAudience(campaign: CampaignRecord): Promise<number> {
  const { from, params } = await audienceQuery(campaign)
  let after = 0
  while (true) {
    const contacts = await sqlRun(`SELECT c.id, c.uuid, c.email, c.phone, c.first_name, c.last_name, c.properties ${from} AND c.id > ? ORDER BY c.id LIMIT ${PAGE}`, [...params, after])
    if (contacts.length === 0)
      break
    after = Number(contacts.at(-1)!.id)
    const at = iso()
    const values: unknown[] = []
    let rows = 0
    for (const contact of contacts) {
      const address = normalizedRecipient(campaign.channel, String((campaign.channel === 'sms' ? contact.phone : contact.email) ?? ''))
      if (!address)
        continue
      rows++
      values.push(
        randomUUID(), campaign.teamId, campaign.id, Number(contact.id), campaign.channel,
        createHash('sha256').update(address).digest('hex'), 'queued', `campaign:${campaign.teamId}:${campaign.id}:${contact.uuid || contact.id}`,
        JSON.stringify({ address, firstName: contact.first_name, lastName: contact.last_name, properties: jsonDocument(contact.properties) }),
        at, at,
      )
    }
    if (rows > 0) {
      const row = `(?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?)`
      await sqlRun(
        `INSERT INTO campaign_recipients (uuid, team_id, campaign_id, contact_id, channel, address_hash, status, idempotency_key, snapshot, created_at, updated_at)
         VALUES ${Array.from({ length: rows }, () => row).join(', ')} ON CONFLICT (campaign_id, contact_id) DO NOTHING`,
        values,
      )
    }
  }
  const total = Number((await sqlRun('SELECT COUNT(*) AS total FROM campaign_recipients WHERE campaign_id = ?', [campaign.id]))[0]?.total ?? 0)
  await sqlRun('UPDATE campaigns SET snapshot_at = ?, audience_size = ?, updated_at = ? WHERE id = ? AND team_id = ?', [iso(), total, iso(), campaign.id, campaign.teamId])
  return total
}

export interface Recipient {
  id: number
  contactId: number
  address: string
  properties: unknown
}

/** The next recipients due, oldest first. */
export async function dueRecipients(campaign: CampaignRecord, limit: number): Promise<Recipient[]> {
  const rows = await sqlRun(
    'SELECT id, contact_id, snapshot FROM campaign_recipients WHERE campaign_id = ? AND status = ? AND (scheduled_at IS NULL OR scheduled_at <= ?) ORDER BY id LIMIT ?',
    [campaign.id, 'queued', iso(), limit],
  )
  return rows.map((row) => {
    const snapshot = jsonDocument(row.snapshot)
    return { id: Number(row.id), contactId: Number(row.contact_id), address: normalizedRecipient(campaign.channel, String(snapshot.address ?? '')), properties: snapshot.properties }
  })
}

export async function settleRecipient(id: number, status: 'sent' | 'failed' | 'suppressed'): Promise<void> {
  await sqlRun('UPDATE campaign_recipients SET status = ?, updated_at = ? WHERE id = ? AND status = ?', [status, iso(), id, 'queued'])
}

export async function deferRecipient(id: number, until: Date): Promise<void> {
  await sqlRun('UPDATE campaign_recipients SET scheduled_at = ?, updated_at = ? WHERE id = ? AND status = ?', [iso(until), iso(), id, 'queued'])
}

/** A claim older than this belongs to a worker that is gone: far past any mail server's patience. */
const CLAIM_LOST_MS = 15 * 60_000

export type Claim =
  /** This worker's to send. */
  | { state: 'claimed', id: number, uuid: string }
  /** Settled before, by an earlier pass or for another contact with the same address. */
  | { state: 'sent' | 'failed' }
  /** Another worker has it now. */
  | { state: 'busy' }
  /** A worker died between claiming it and recording what happened. */
  | { state: 'lost', id: number }

export async function claimDelivery(campaign: CampaignRecord, recipient: string): Promise<Claim> {
  const key = deliveryIdempotencyKey({ teamId: campaign.teamId, campaignId: campaign.id, channel: campaign.channel, recipient })
  const at = iso()
  await sqlRun(
    'INSERT INTO campaign_sends (uuid, team_id, campaign_id, channel, recipient, idempotency_key, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (idempotency_key) DO NOTHING',
    [randomUUID(), campaign.teamId, campaign.id, campaign.channel, recipient, key, 'queued', at, at],
  )
  const mine = (await sqlRun('UPDATE campaign_sends SET status = ?, error = NULL, updated_at = ? WHERE idempotency_key = ? AND status IN (?, ?) RETURNING id, uuid', ['sending', at, key, 'queued', 'deferred']))[0]
  if (mine)
    return { state: 'claimed', id: Number(mine.id), uuid: String(mine.uuid) }
  const row = (await sqlRun('SELECT id, status, updated_at FROM campaign_sends WHERE idempotency_key = ?', [key]))[0]
  const status = String(row?.status)
  if (status === 'sending')
    return Date.now() - (dateOf(row!.updated_at)?.getTime() ?? 0) > CLAIM_LOST_MS ? { state: 'lost', id: Number(row!.id) } : { state: 'busy' }
  return { state: ['failed', 'cancelled', 'suppressed'].includes(status) ? 'failed' : 'sent' }
}

/** Put a claim back: nothing was sent, and nothing was wrong with the message. */
export async function unclaimDelivery(id: number): Promise<void> {
  await sqlRun('UPDATE campaign_sends SET status = ?, updated_at = ? WHERE id = ?', ['queued', iso(), id])
}

/** The carrier can report on a text before this runs, and what it said stands. */
export async function markSent(id: number, values: { messageId: string | null, segments?: number }): Promise<void> {
  await sqlRun("UPDATE campaign_sends SET status = CASE WHEN status = 'sending' THEN 'sent' ELSE status END, provider_message_id = ?, segments = ?, sent_at = ?, updated_at = ? WHERE id = ?", [values.messageId, values.segments ?? null, iso(), iso(), id])
}

/** `unknown` marks a message that may have arrived, which is never offered for retry. */
export async function markFailed(id: number, error: string, outcome: 'rejected' | 'unknown'): Promise<void> {
  await sqlRun(`UPDATE campaign_sends SET status = ?, error = ?, metadata = ${JSON_PARAM}, failed_at = ?, updated_at = ? WHERE id = ?`, ['failed', error.slice(0, 2000), JSON.stringify({ outcome }), iso(), iso(), id])
}

/** Minutes between attempts at a message the server would not take yet. Four attempts in all. */
export const RETRY_MINUTES = [5, 30, 120]

/**
 * Record an attempt that failed for a reason that passes, and answer when to
 * try again, or null when it has been tried enough.
 */
export async function recordAttempt(campaign: CampaignRecord, recipientId: number, send: { id: number, uuid: string }, error: string): Promise<Date | null> {
  const earlier = Number((await sqlRun('SELECT COUNT(*) AS total FROM delivery_attempts WHERE campaign_send_id = ?', [send.id]))[0]?.total ?? 0)
  const wait = RETRY_MINUTES[earlier]
  const retryAt = wait === undefined ? null : new Date(Date.now() + wait * 60_000)
  const at = iso()
  await sqlRun(
    'INSERT INTO delivery_attempts (uuid, team_id, campaign_recipient_id, campaign_send_id, channel, provider, idempotency_key, attempt, status, retry_class, error_message, retry_at, attempted_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (team_id, idempotency_key) DO NOTHING',
    [randomUUID(), campaign.teamId, recipientId, send.id, campaign.channel, campaign.channel === 'sms' ? 'twilio' : 'mail', `${send.uuid}:${earlier + 1}`, earlier + 1, retryAt ? 'deferred' : 'failed', 'transient', error.slice(0, 1000), retryAt ? iso(retryAt) : null, at, at, at],
  )
  if (retryAt)
    await sqlRun('UPDATE campaign_sends SET status = ?, error = ?, updated_at = ? WHERE id = ?', ['deferred', error.slice(0, 2000), at, send.id])
  return retryAt
}

export interface Progress {
  sent: number
  failed: number
  suppressed: number
  queued: number
  /** When the next queued recipient is due, or null when one is due already. */
  nextDue: Date | null
}

export async function campaignProgress(campaignId: number): Promise<Progress> {
  const rows = await sqlRun('SELECT status, COUNT(*) AS total FROM campaign_recipients WHERE campaign_id = ? GROUP BY status', [campaignId])
  const count = (...statuses: string[]): number => rows.filter(row => statuses.includes(String(row.status))).reduce((sum, row) => sum + Number(row.total), 0)
  const queued = count('queued')
  const now = iso()
  const waiting = queued === 0
    ? undefined
    : (await sqlRun('SELECT MIN(COALESCE(scheduled_at, ?)) AS next FROM campaign_recipients WHERE campaign_id = ? AND status = ?', ['', campaignId, 'queued']))[0]?.next
  const next = waiting && String(waiting) > now ? new Date(String(waiting)) : null
  return { sent: count('sent', 'delivered'), failed: count('failed'), suppressed: count('suppressed'), queued, nextDue: next }
}

/**
 * Offer the failed messages of a campaign again: the ones that certainly did
 * not arrive. One whose outcome nobody knows stays failed, since a second
 * copy is worse than none. Answers how many were put back.
 */
export async function requeueFailed(teamId: number, campaignId: number): Promise<number> {
  const at = iso()
  const sends = await sqlRun(
    `UPDATE campaign_sends SET status = ?, error = NULL, failed_at = NULL, updated_at = ?
      WHERE campaign_id = ? AND team_id = ? AND status = ? AND (metadata IS NULL OR CAST(metadata AS TEXT) NOT LIKE ?) RETURNING id, recipient, channel`,
    ['queued', at, campaignId, teamId, 'failed', '%unknown%'],
  )
  let requeued = 0
  for (let i = 0; i < sends.length; i += PAGE) {
    const page = sends.slice(i, i + PAGE)
    const marks = page.map(() => '?').join(', ')
    // Tried enough before; asked for again, it gets the same patience as the first time.
    await sqlRun(`DELETE FROM delivery_attempts WHERE campaign_send_id IN (${marks})`, page.map(send => send.id))
    const rows = await sqlRun(
      `UPDATE campaign_recipients SET status = ?, scheduled_at = NULL, updated_at = ? WHERE campaign_id = ? AND team_id = ? AND status = ? AND address_hash IN (${marks}) RETURNING id`,
      ['queued', at, campaignId, teamId, 'failed', ...page.map(send => createHash('sha256').update(String(send.recipient)).digest('hex'))],
    )
    requeued += rows.length
  }
  return requeued
}
