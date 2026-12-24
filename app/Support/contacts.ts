import type { SqlRun } from './sqlRun'
import { createHash, randomUUID } from 'node:crypto'
import { refreshMemberCount } from './audienceMembership'
import { normalizedRecipient, normalizePhone } from './deliveryPolicy'
import { jsonDocument } from './jsonDocument'
import { JSON_PARAM, sqlRun, sqlTransaction } from './sqlRun'
import { ensureOpenMeters } from './usagePeriods'

/** Contacts added, changed and imported by the people of a workspace, and taken out of it for good. */

export interface ContactFields {
  email?: string | null
  phone?: string | null
  firstName?: string | null
  lastName?: string | null
}

/** The most rows one import takes. A longer list is sent in parts. */
export const IMPORT_ROWS = 10_000

const COLUMNS = { email: 'email', phone: 'phone', firstName: 'first_name', lastName: 'last_name' } as const

/** What was sent for a contact, in the form it is stored in, or why it cannot be. Only what was sent is answered. */
export function readContact(input: Record<string, unknown>): { ok: true, fields: ContactFields } | { ok: false, error: string } {
  const fields: ContactFields = {}
  const text = (value: unknown): string => (value === null || value === undefined ? '' : String(value).trim())
  if (input.email !== undefined) {
    const email = text(input.email).toLowerCase()
    if (email && (email.length > 255 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)))
      return { ok: false, error: `${email.slice(0, 80)} is not an email address` }
    fields.email = email || null
  }
  if (input.phone !== undefined) {
    const raw = text(input.phone)
    const phone = raw ? normalizePhone(raw) : null
    if (phone === undefined)
      return { ok: false, error: `${raw.slice(0, 40)} is not a phone number` }
    fields.phone = phone
  }
  for (const [key, label] of [['firstName', 'First name'], ['lastName', 'Last name']] as const) {
    if (input[key] === undefined)
      continue
    const name = text(input[key])
    if (name.length > 100)
      return { ok: false, error: `${label} must be 100 characters or fewer` }
    fields[key] = name || null
  }
  return { ok: true, fields }
}

/** How many more contacts the workspace's plan holds. `null` is no limit. */
export async function contactRoom(teamId: number): Promise<number | null> {
  await ensureOpenMeters(sqlRun, teamId)
  const at = new Date().toISOString()
  const [meter] = await sqlRun('SELECT included_quantity FROM usage_meters WHERE team_id = ? AND key = ? AND period_start <= ? AND period_end > ?', [teamId, 'contacts', at, at])
  if (!meter)
    return 0
  if (meter.included_quantity === null || meter.included_quantity === undefined)
    return null
  const [held] = await sqlRun('SELECT COUNT(*) AS total FROM contacts WHERE team_id = ? AND status <> ?', [teamId, 'archived'])
  return Math.max(0, Number(meter.included_quantity) - Number(held?.total ?? 0))
}

const PAGE = 500
const marks = (count: number): string => Array.from({ length: count }, () => '?').join(', ')

function pages<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / PAGE) }, (_, i) => items.slice(i * PAGE, (i + 1) * PAGE))
}

/**
 * Record that these people agreed to be written to, on the word of the person
 * adding them, for every address that has not said otherwise. One that
 * unsubscribed, bounced or complained is never put back this way: only its
 * owner can do that. Answers the addresses that were held back.
 */
export async function attestConsent(input: { teamId: number, userId: number, channel: 'email' | 'sms', recipients: string[], source: string, statement: string }): Promise<string[]> {
  const { teamId, channel } = input
  const held: string[] = []
  for (const recipients of pages([...new Set(input.recipients)])) {
    const suppressed = await sqlRun(`SELECT recipient FROM communication_suppressions WHERE team_id = ? AND channel = ? AND lifted_at IS NULL AND recipient IN (${marks(recipients.length)})`, [teamId, channel, ...recipients])
    const decisions = await sqlRun(`SELECT recipient, action FROM consent_events WHERE team_id = ? AND channel = ? AND action <> ? AND recipient IN (${marks(recipients.length)}) ORDER BY occurred_at, id`, [teamId, channel, 'requested', ...recipients])
    const latest = new Map(decisions.map(row => [String(row.recipient), String(row.action)]))
    const no = new Set(suppressed.map(row => String(row.recipient)))
    for (const [recipient, action] of latest) {
      if (action === 'revoked' || action === 'suppressed')
        no.add(recipient)
    }
    held.push(...no)
    // Somebody who has already said yes keeps their own, better, record of it.
    const adding = recipients.filter(recipient => !no.has(recipient) && !latest.has(recipient))
    if (adding.length === 0)
      continue
    const at = new Date().toISOString()
    const proof = JSON.stringify({ attestedBy: input.userId, statement: input.statement })
    await sqlRun(
      `INSERT INTO consent_events (uuid, team_id, recipient, channel, action, purpose, source, policy_version, idempotency_key, proof, occurred_at, created_at, updated_at)
       VALUES ${adding.map(() => `(?, ?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?)`).join(', ')} ON CONFLICT (team_id, idempotency_key) DO NOTHING`,
      adding.flatMap(recipient => [randomUUID(), teamId, recipient, channel, 'granted', 'marketing', input.source, '1.0', `attested:${input.source}:${channel}:${createHash('sha256').update(recipient).digest('hex')}`, proof, at, at, at]),
    )
  }
  return held
}

/** Put contacts in an audience. Somebody who left it stays out unless they were picked by hand. */
export async function addMembers(teamId: number, audienceId: number, contactIds: number[], options: { rejoin?: boolean } = {}): Promise<number> {
  let added = 0
  for (const ids of pages([...new Set(contactIds)])) {
    // Read back first, so an id from another workspace adds nobody.
    const mine = (await sqlRun(`SELECT id FROM contacts WHERE team_id = ? AND id IN (${marks(ids.length)})`, [teamId, ...ids])).map(row => Number(row.id))
    if (mine.length === 0)
      continue
    const at = new Date().toISOString()
    const rows = await sqlRun(
      `INSERT INTO audience_memberships (uuid, team_id, audience_id, contact_id, status, joined_at, created_at, updated_at)
       VALUES ${mine.map(() => '(?, ?, ?, ?, ?, ?, ?, ?)').join(', ')} ON CONFLICT (audience_id, contact_id) DO ${options.rejoin
         ? `UPDATE SET status = excluded.status, left_at = NULL, updated_at = excluded.updated_at WHERE audience_memberships.status <> 'active'`
         : 'NOTHING'} RETURNING id`,
      mine.flatMap(id => [randomUUID(), teamId, audienceId, id, 'active', at, at, at]),
    )
    added += rows.length
  }
  await refreshMemberCount(teamId, audienceId)
  return added
}

export interface ImportOutcome { created: number, updated: number, unchanged: number, rejected: { row: number, reason: string }[], overLimit: number, heldBack: number }

/**
 * Bring a list in. An address the workspace already has gets the details it
 * was missing and keeps the ones it has: what somebody typed about themselves
 * is not overwritten by an older spreadsheet.
 */
export async function importContacts(input: { teamId: number, userId: number, rows: Record<string, unknown>[], source: string, audienceId?: number, consent?: string }): Promise<ImportOutcome> {
  const { teamId } = input
  const out: ImportOutcome = { created: 0, updated: 0, unchanged: 0, rejected: [], overLimit: 0, heldBack: 0 }
  const people = new Map<string, ContactFields>()
  for (const [index, raw] of input.rows.entries()) {
    const read = readContact(raw)
    // The first row of a file is its headings.
    const row = index + 2
    if (!read.ok)
      out.rejected.push({ row, reason: read.error })
    else if (!read.fields.email)
      out.rejected.push({ row, reason: 'No email address' })
    else if (people.has(read.fields.email))
      out.rejected.push({ row, reason: `${read.fields.email} is in the file twice` })
    else
      people.set(read.fields.email, read.fields)
  }

  const room = await contactRoom(teamId)
  let left = room ?? Number.POSITIVE_INFINITY
  const contactIds: number[] = []
  const addresses: string[] = []
  for (const batch of pages([...people.values()])) {
    const known = new Map((await sqlRun(`SELECT id, email, phone, first_name, last_name FROM contacts WHERE team_id = ? AND email IN (${marks(batch.length)})`, [teamId, ...batch.map(person => person.email)])).map(row => [String(row.email), row]))
    const at = new Date().toISOString()
    const adding: ContactFields[] = []
    for (const person of batch) {
      const row = known.get(person.email!)
      if (!row) {
        if (left <= 0) {
          out.overLimit++
          continue
        }
        left--
        adding.push(person)
        continue
      }
      contactIds.push(Number(row.id))
      addresses.push(person.email!)
      const missing = (['phone', 'firstName', 'lastName'] as const).filter(key => person[key] && !row[COLUMNS[key]])
      if (missing.length === 0) {
        out.unchanged++
        continue
      }
      await sqlRun(`UPDATE contacts SET ${missing.map(key => `${COLUMNS[key]} = ?`).join(', ')}, updated_at = ? WHERE id = ? AND team_id = ?`, [...missing.map(key => person[key]), at, Number(row.id), teamId])
      out.updated++
    }
    if (adding.length > 0) {
      const rows = await sqlRun(
        `INSERT INTO contacts (uuid, team_id, email, phone, first_name, last_name, status, source, properties, created_at, updated_at)
         VALUES ${adding.map(() => `(?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?)`).join(', ')} ON CONFLICT (team_id, email) DO NOTHING RETURNING id`,
        adding.flatMap(person => [randomUUID(), teamId, person.email, person.phone ?? null, person.firstName ?? null, person.lastName ?? null, 'active', input.source, '{}', at, at]),
      )
      out.created += rows.length
      contactIds.push(...rows.map(row => Number(row.id)))
      addresses.push(...adding.map(person => person.email!))
    }
  }
  if (input.consent)
    out.heldBack = (await attestConsent({ teamId, userId: input.userId, channel: 'email', recipients: addresses, source: input.source, statement: input.consent })).length
  if (input.audienceId)
    await addMembers(teamId, input.audienceId, contactIds)
  return out
}

/** The addresses that are this contact's and no other contact's in the workspace. Two people may share a phone. */
async function ownAddresses(run: SqlRun, teamId: number, contact: Record<string, unknown>): Promise<string[]> {
  const email = normalizedRecipient('email', String(contact.email ?? ''))
  const phone = normalizedRecipient('sms', String(contact.phone ?? ''))
  const shared = phone ? await run('SELECT id FROM contacts WHERE team_id = ? AND phone IN (?, ?) AND id <> ? LIMIT 1', [teamId, phone, String(contact.phone), Number(contact.id)]) : []
  return [email, shared.length === 0 ? phone : ''].filter(Boolean)
}

/** Matches a JSON document that has `address` as a whole value. The address holds no quote; `%` and `_` are escaped. */
const holding = (address: string): string => `%"${address.replace(/[\\%_]/g, char => `\\${char}`)}"%`
const HOLDS = `LOWER(CAST(payload AS TEXT)) LIKE ? ESCAPE '\\'`

/** Rows that hang off a contact and say nothing once it is gone. */
const REMOVED = ['audience_memberships', 'contact_field_values', 'contact_identities', 'contact_merges', 'contact_tags', 'publication_members', 'form_submissions'] as const

/** Everything the workspace holds about one person, for them to be given. Null when there is no such contact. */
export async function contactRecord(teamId: number, contactId: number): Promise<Record<string, unknown> | null> {
  const [contact] = await sqlRun('SELECT * FROM contacts WHERE id = ? AND team_id = ?', [contactId, teamId])
  if (!contact)
    return null
  const addresses = await ownAddresses(sqlRun, teamId, contact)
  const mine = (table: string): Promise<Record<string, unknown>[]> => sqlRun(`SELECT * FROM ${table} WHERE team_id = ? AND contact_id = ? ORDER BY id`, [teamId, contactId])
  const about = async (table: string): Promise<Record<string, unknown>[]> => addresses.length === 0
    ? []
    : sqlRun(`SELECT * FROM ${table} WHERE team_id = ? AND recipient IN (${marks(addresses.length)}) ORDER BY id`, [teamId, ...addresses])
  const tables = ['audience_memberships', 'contact_field_values', 'contact_identities', 'contact_tags', 'form_submissions', 'delivery_events', 'commerce_carts', 'commerce_events', 'attribution_events', 'publication_members', 'referrals'] as const
  const [consent, suppressions, messages, automations, ...rows] = await Promise.all([
    about('consent_events'),
    about('communication_suppressions'),
    about('campaign_sends'),
    sqlRun('SELECT * FROM automation_runs WHERE team_id = ? AND subject_type = ? AND subject_id = ? ORDER BY id', [teamId, 'contact', String(contactId)]),
    ...tables.map(mine),
  ])
  // Row ids mean nothing outside this database, and JSON columns read as documents.
  const clean = (row: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(Object.entries(row)
    .filter(([key, value]) => key !== 'id' && !key.endsWith('_id') && value !== null)
    .map(([key, value]) => [key, typeof value === 'string' && /^[[{]/.test(value) ? jsonDocument(value) : value]))
  return {
    generated_at: new Date().toISOString(),
    contact: clean(contact),
    consent: consent!.map(clean),
    suppressions: suppressions!.map(clean),
    messages: messages!.map(clean),
    automations: automations!.map(clean),
    ...Object.fromEntries(tables.map((table, i) => [table, rows[i]!.map(clean)])),
  }
}

/**
 * Take a person out of the workspace for good.
 *
 * What is only about them is deleted. What the workspace counts with, a send,
 * a sale, a run, stays as a number with nothing left in it that says whose it
 * was. An unsubscribe or a bounce stays under their address: it is what stops
 * them being written to again if a later import brings the address back.
 */
export async function eraseContact(teamId: number, contactId: number): Promise<Record<string, number> | null> {
  const audiences = (await sqlRun('SELECT audience_id FROM audience_memberships WHERE team_id = ? AND contact_id = ?', [teamId, contactId])).map(row => Number(row.audience_id))
  const counts = await sqlTransaction(async (run) => {
    const [contact] = await run('SELECT * FROM contacts WHERE id = ? AND team_id = ?', [contactId, teamId])
    if (!contact)
      return null
    const at = new Date().toISOString()
    const done: Record<string, number> = {}
    const step = async (name: string, sql: string, params: unknown[]): Promise<void> => {
      done[name] = (done[name] ?? 0) + (await run(`${sql} RETURNING id`, params)).length
    }
    const addresses = await ownAddresses(run, teamId, contact)
    const id = String(contactId)

    for (const table of REMOVED)
      await step(table, `DELETE FROM ${table} WHERE team_id = ? AND contact_id = ?`, [teamId, contactId])
    await step('campaign_recipients', `UPDATE campaign_recipients SET contact_id = NULL, address_hash = ?, snapshot = ${JSON_PARAM}, status = CASE WHEN status = 'queued' THEN 'cancelled' ELSE status END, updated_at = ? WHERE team_id = ? AND contact_id = ?`, ['erased', '{}', at, teamId, contactId])
    await step('delivery_events', `UPDATE delivery_events SET contact_id = NULL, payload = ${JSON_PARAM} WHERE team_id = ? AND contact_id = ?`, ['{}', teamId, contactId])
    await step('commerce_carts', 'UPDATE commerce_carts SET contact_id = NULL, email = NULL, recovery_url = NULL WHERE team_id = ? AND contact_id = ?', [teamId, contactId])
    await step('commerce_events', `UPDATE commerce_events SET contact_id = NULL, payload = ${JSON_PARAM} WHERE team_id = ? AND contact_id = ?`, ['{}', teamId, contactId])
    await step('attribution_events', 'UPDATE attribution_events SET contact_id = NULL WHERE team_id = ? AND contact_id = ?', [teamId, contactId])
    await step('referrals', 'UPDATE referrals SET contact_id = NULL WHERE team_id = ? AND contact_id = ?', [teamId, contactId])
    await run('UPDATE data_requests SET contact_id = NULL WHERE team_id = ? AND contact_id = ?', [teamId, contactId])

    const runs = 'SELECT id FROM automation_runs WHERE team_id = ? AND subject_type = ? AND subject_id = ?'
    const ofRuns = [teamId, 'contact', id]
    await run(`UPDATE automation_step_runs SET input = NULL, output = NULL WHERE automation_run_id IN (${runs})`, ofRuns)
    for (const table of ['automation_dead_letters', 'automation_approvals'])
      await run(`UPDATE ${table} SET payload = ${JSON_PARAM} WHERE automation_run_id IN (${runs})`, ['{}', ...ofRuns])
    await step('automation_runs', `UPDATE automation_runs SET subject_id = NULL, context = ${JSON_PARAM}, status = CASE WHEN status IN ('queued', 'running', 'waiting') THEN 'cancelled' ELSE status END, updated_at = ? WHERE team_id = ? AND subject_type = ? AND subject_id = ?`, ['{}', at, ...ofRuns])

    for (const address of addresses) {
      await step('consent_events', 'DELETE FROM consent_events WHERE team_id = ? AND recipient = ?', [teamId, address])
      await step('campaign_sends', 'UPDATE campaign_sends SET recipient = ?, metadata = NULL WHERE team_id = ? AND recipient = ?', ['erased', teamId, address])
      await step('webhook_events', `UPDATE webhook_events SET payload = ${JSON_PARAM} WHERE team_id = ? AND status IN ('processed', 'dead_lettered') AND ${HOLDS}`, ['{}', teamId, holding(address)])
      for (const row of await run(`SELECT id, recipients, suppressed FROM app_sends WHERE team_id = ? AND (${HOLDS.replace('payload', 'recipients')} OR ${HOLDS.replace('payload', 'suppressed')})`, [teamId, holding(address), holding(address)])) {
        const without = (value: unknown): string => JSON.stringify((jsonDocument(value) as unknown as unknown[]).map(item => (String(item).toLowerCase() === address ? 'erased' : item)))
        await run(`UPDATE app_sends SET recipients = ${JSON_PARAM}, suppressed = ${JSON_PARAM} WHERE id = ?`, [without(row.recipients), without(row.suppressed), Number(row.id)])
        done.app_sends = (done.app_sends ?? 0) + 1
      }
    }
    await step('contacts', 'DELETE FROM contacts WHERE team_id = ? AND id = ?', [teamId, contactId])
    return Object.fromEntries(Object.entries(done).filter(([, count]) => count > 0))
  })
  if (counts) {
    for (const audienceId of new Set(audiences))
      await refreshMemberCount(teamId, audienceId)
  }
  return counts
}
