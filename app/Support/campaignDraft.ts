import type { RequestInstance } from '@stacksjs/types'
import { campaignAudienceId, campaignSegmentId } from './campaignDelivery'
import { jsonDocument } from './jsonDocument'
import { JSON_PARAM, sqlRun } from './sqlRun'

/**
 * Changing a campaign that has not gone anywhere yet.
 *
 * Once its recipients are written down some of them may have had it, so the
 * rest must get the same thing. Until then a draft, or a scheduled campaign
 * that was paused, is still only words on a page.
 */
const UNSENT = 'snapshot_at IS NULL AND status IN (?, ?)'
const UNSENT_STATUSES = ['draft', 'paused']

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

export type DraftRead = { ok: true, columns: Record<string, unknown> } | { ok: false, error: string }

/** The changes a request asks for, by column. What it does not name is left alone. */
export function readCampaignChanges(request: Pick<RequestInstance, 'get'>): DraftRead {
  const columns: Record<string, unknown> = {}
  const no = (error: string): DraftRead => ({ ok: false, error })
  const given = (name: string): { is: boolean, text: string } => {
    const value = request.get(name) as unknown
    return { is: value !== undefined, text: value === null || value === undefined ? '' : String(value).trim() }
  }

  const name = given('name')
  if (name.is) {
    if (name.text.length < 3 || name.text.length > 255)
      return no('A campaign name is between 3 and 255 characters')
    columns.name = name.text
  }
  const type = given('type')
  if (type.is) {
    if (type.text !== 'email' && type.text !== 'sms')
      return no('A campaign is sent by email or sms')
    columns.type = type.text
  }
  const subject = given('subject')
  if (subject.is) {
    if (subject.text.length > 255)
      return no('A subject line can be at most 255 characters')
    columns.subject = subject.text || null
  }
  const text = given('text')
  if (text.is) {
    if (!text.text)
      return no('A campaign needs a message to send')
    columns.text = text.text
  }
  for (const [field, longest] of [['from_address', 255], ['reply_to', 255]] as const) {
    const address = given(field)
    if (!address.is)
      continue
    if (address.text && (address.text.length > longest || !EMAIL.test(address.text)))
      return no(`${field} must be an email address`)
    columns[field] = address.text || null
  }
  const fromName = given('from_name')
  if (fromName.is) {
    if (fromName.text.length > 100)
      return no('The name an email is from can be at most 100 characters')
    columns.from_name = fromName.text || null
  }
  const audience = request.get('segment_definition') as unknown
  if (audience !== undefined) {
    const { audienceId, segmentId } = jsonDocument(audience)
    if (audienceId !== undefined && segmentId !== undefined)
      return no('A campaign is for an audience or a segment, not both')
    const [name, id] = segmentId === undefined ? ['audienceId', audienceId] : ['segmentId', segmentId]
    if (id !== undefined && !(Number.isSafeInteger(Number(id)) && Number(id) > 0))
      return no(`${name} must be a positive integer`)
    columns.segment_definition = id === undefined ? null : JSON.stringify({ [name]: Number(id) })
  }
  const scheduled = given('scheduled_at')
  if (scheduled.is) {
    const at = new Date(scheduled.text)
    if (scheduled.text && Number.isNaN(at.getTime()))
      return no('scheduled_at must be a date and time')
    columns.scheduled_at = scheduled.text ? at.toISOString() : null
  }
  return Object.keys(columns).length > 0 ? { ok: true, columns } : no('Send something to change')
}

/** Save changes to a campaign nobody has been sent. False when it has moved on. */
export async function saveCampaignChanges(teamId: number, id: number, columns: Record<string, unknown>): Promise<boolean> {
  const names = Object.keys(columns)
  const sets = names.map(name => `${name} = ${name === 'segment_definition' ? JSON_PARAM : '?'}`)
  const rows = await sqlRun(
    `UPDATE campaigns SET ${sets.join(', ')}, updated_at = ? WHERE id = ? AND team_id = ? AND ${UNSENT} RETURNING id`,
    [...names.map(name => columns[name]), new Date().toISOString(), id, teamId, ...UNSENT_STATUSES],
  )
  return rows.length > 0
}

/** The name of a campaign that has yet to go out to a target, which must not be deleted from under it. */
export async function waitingCampaign(teamId: number, matches: (target: { audienceId?: number, segmentId?: number }) => boolean): Promise<string | null> {
  const waiting = await sqlRun('SELECT name, segment_definition FROM campaigns WHERE team_id = ? AND CAST(status AS TEXT) NOT IN (?, ?, ?, ?, ?)', [teamId, 'sent', 'failed', 'cancelled', 'completed', 'archived'])
  const found = waiting.find(row => matches({ audienceId: campaignAudienceId(row.segment_definition), segmentId: campaignSegmentId(row.segment_definition) }))
  return found ? String(found.name) : null
}

/** Delete a campaign nobody has been sent. One that went out is the record of what people received, and stays. */
export async function deleteUnsentCampaign(teamId: number, id: number): Promise<boolean> {
  const rows = await sqlRun('DELETE FROM campaigns WHERE id = ? AND team_id = ? AND snapshot_at IS NULL AND status IN (?, ?, ?) RETURNING id', [id, teamId, ...UNSENT_STATUSES, 'cancelled'])
  return rows.length > 0
}
