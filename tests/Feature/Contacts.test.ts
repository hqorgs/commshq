/** Contacts over HTTP: added, imported, exported, put in audiences, and erased. */
import type { Person } from '../support/people'
import { beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { consentAllows } from '../../app/Support/emailDelivery'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { addConsent, addContact, insert, makeTeam, now, one, setAllowance, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let owner: Person
let member: Person

beforeAll(async () => {
  await refreshDatabase()
}, SETUP_TIMEOUT)
beforeEach(async () => {
  teamId = await makeTeam()
  await setAllowance(teamId, 'contacts', 5)
  owner = await person(teamId, 'owner')
  member = await person(teamId, 'member')
})

const audience = (name = 'Readers', team = teamId) => insert('audiences', { team_id: team, name, channel: 'all', member_count: 0 })
const count = async (table: string, where = '1 = 1', params: unknown[] = []) => Number((await one(`SELECT COUNT(*) AS n FROM ${table} WHERE team_id = ? AND ${where}`, [teamId, ...params])).n)

describe('adding a contact', () => {
  it('stores one form of an address, and consent only when somebody vouches for it', async () => {
    const made = await member.as.post('/api/v1/contacts', { email: ' Ada@Example.com ', firstName: 'Ada', phone: '(555) 200-1234' })
    expect(made.status).toBe(201)
    expect(await one('SELECT email, phone, status FROM contacts WHERE team_id = ?', [teamId])).toEqual({ email: 'ada@example.com', phone: '+15552001234', status: 'active' })
    expect(await consentAllows(teamId, 'email', 'ada@example.com')).toBe(false)
    expect((await member.as.post('/api/v1/contacts', { email: 'ADA@example.com' })).status).toBe(409)
    expect((await member.as.post('/api/v1/contacts', { email: 'nope' })).status).toBe(422)

    expect((await member.as.post('/api/v1/contacts', { email: 'bo@example.com', consent: true, audienceId: await audience() })).status).toBe(201)
    expect(await consentAllows(teamId, 'email', 'bo@example.com')).toBe(true)
    expect(await one('SELECT member_count FROM audiences WHERE team_id = ?', [teamId])).toEqual({ member_count: 1 })
  })

  it('stops at what the plan holds, and archiving makes room', async () => {
    await setAllowance(teamId, 'contacts', 1)
    const id = await addContact(teamId, { email: 'one@example.com' })
    expect((await member.as.post('/api/v1/contacts', { email: 'two@example.com' })).status).toBe(402)
    expect((await member.as.patch(`/api/v1/contacts/${id}`, { status: 'archived' })).status).toBe(200)
    expect((await member.as.post('/api/v1/contacts', { email: 'two@example.com' })).status).toBe(201)
    expect((await member.as.patch(`/api/v1/contacts/${id}`, { status: 'active' })).status).toBe(402)
  })
})

describe('changing a contact', () => {
  it('cannot resubscribe somebody, or reach into another workspace', async () => {
    const id = await addContact(teamId, { email: 'gone@example.com' })
    await sqlRun('UPDATE contacts SET status = ? WHERE id = ?', ['unsubscribed', id])
    expect((await member.as.patch(`/api/v1/contacts/${id}`, { status: 'active' })).status).toBe(422)
    expect((await member.as.patch(`/api/v1/contacts/${id}`, { lastName: 'Gone', email: '', phone: '' })).status).toBe(422)
    expect((await member.as.patch(`/api/v1/contacts/${id}`, { lastName: 'Gone' })).status).toBe(200)
    expect(await one('SELECT last_name, status, email FROM contacts WHERE id = ?', [id])).toEqual({ last_name: 'Gone', status: 'unsubscribed', email: 'gone@example.com' })

    const other = await addContact(await makeTeam(), { email: 'theirs@example.com' })
    expect((await member.as.patch(`/api/v1/contacts/${other}`, { lastName: 'x' })).status).toBe(404)
    expect((await owner.as.delete(`/api/v1/contacts/${other}`)).status).toBe(404)
  })
})

describe('an import', () => {
  it('adds, fills in and refuses row by row, within the plan', async () => {
    await addContact(teamId, { email: 'known@example.com' })
    await sqlRun('UPDATE contacts SET first_name = ? WHERE team_id = ?', ['Kept', teamId])
    const list = await audience()
    const csv = ['Email Address,First Name,Last Name', 'KNOWN@example.com,Other,Known', 'a@example.com,A,', 'a@example.com,A,', 'not an address,B,', ...[1, 2, 3, 4].map(i => `n${i}@example.com,,`)].join('\r\n')
    const response = await member.as.post('/api/v1/contacts/import', { csv, filename: 'list.csv', audienceId: list, consent: true })
    expect(response.status).toBe(201)
    expect((await response.json()).data).toMatchObject({ total: 8, created: 4, updated: 1, overLimit: 1, rejectedCount: 2, rejected: [{ row: 4 }, { row: 5 }] })
    expect(await one('SELECT first_name, last_name FROM contacts WHERE email = ? AND team_id = ?', ['known@example.com', teamId])).toEqual({ first_name: 'Kept', last_name: 'Known' })
    expect(await one('SELECT member_count FROM audiences WHERE id = ?', [list])).toEqual({ member_count: 5 })
    expect(await one('SELECT status, total_rows, imported_rows, rejected_rows FROM audience_imports WHERE team_id = ?', [teamId])).toEqual({ status: 'completed', total_rows: 8, imported_rows: 5, rejected_rows: 3 })
    expect(await consentAllows(teamId, 'email', 'a@example.com')).toBe(true)
  })

  it('does not put back anybody who left', async () => {
    await addConsent(teamId, 'email', 'left@example.com', 'revoked')
    await insert('communication_suppressions', { team_id: teamId, recipient: 'bounced@example.com', channel: 'email', reason: 'bounce', source: 'test', suppressed_at: now() })
    const response = await member.as.post('/api/v1/contacts/import', { csv: 'email\nleft@example.com\nbounced@example.com\nnew@example.com', consent: true })
    expect((await response.json()).data).toMatchObject({ created: 3, heldBack: 2 })
    expect(await consentAllows(teamId, 'email', 'left@example.com')).toBe(false)
    expect(await consentAllows(teamId, 'email', 'new@example.com')).toBe(true)
  })

  it('says what is wrong with a file', async () => {
    expect((await member.as.post('/api/v1/contacts/import', { csv: 'Name\nAda' })).status).toBe(422)
    expect((await member.as.post('/api/v1/contacts/import', { csv: 'Email' })).status).toBe(422)
    expect((await member.as.post('/api/v1/contacts/import', {})).status).toBe(422)
  })
})

describe('lists and files', () => {
  it('lists one audience, and exports what is listed', async () => {
    const list = await audience()
    const [a, b] = [await addContact(teamId, { email: 'a_1@example.com' }), await addContact(teamId, { email: 'b@example.com' })]
    const theirs = await addContact(await makeTeam(), { email: 'theirs@example.com' })
    const added = await member.as.post(`/api/v1/audiences/${list}/members`, { add: [a, theirs] })
    expect((await added.json()).data).toEqual({ added: 1, removed: 0 })

    const listed = await (await member.as.get(`/api/v1/contacts?audience=${list}`)).json()
    expect(listed).toMatchObject({ total: 1, has_more_pages: false, data: [{ id: a, email: 'a_1@example.com' }], can: { write: true, manage: false } })
    expect((await (await member.as.get('/api/v1/contacts?search=A_1')).json()).total).toBe(1)
    expect((await (await member.as.get('/api/v1/contacts?per_page=1')).json())).toMatchObject({ total: 2, has_more_pages: true, data: [{ id: b }] })

    expect((await member.as.post('/api/v1/contacts/export', {})).status).toBe(403)
    const file = await owner.as.post('/api/v1/contacts/export', { audience: list })
    expect(file.headers.get('content-type')).toContain('text/csv')
    const lines = (await file.text()).trim().split('\r\n')
    expect(lines).toHaveLength(2)
    expect(lines[1]).toStartWith('a_1@example.com,,,,active,test,')

    expect((await (await member.as.post(`/api/v1/audiences/${list}/members`, { remove: [a] })).json()).data.removed).toBe(1)
    expect(await one('SELECT member_count FROM audiences WHERE id = ?', [list])).toEqual({ member_count: 0 })
  })

  it('deletes an audience nothing uses, and keeps its people', async () => {
    const list = await audience()
    const id = await addContact(teamId, { email: 'a@example.com' })
    await member.as.post(`/api/v1/audiences/${list}/members`, { add: [id] })
    const campaign = await insert('campaigns', { team_id: teamId, name: 'C', type: 'email', status: 'scheduled', currency: 'USD', timezone: 'UTC', segment_definition: JSON.stringify({ audienceId: list }) })
    expect((await member.as.delete(`/api/v1/audiences/${list}`)).status).toBe(409)
    await sqlRun('UPDATE campaigns SET status = ? WHERE id = ?', ['sent', campaign])
    expect((await member.as.delete(`/api/v1/audiences/${list}`)).status).toBe(200)
    expect(await count('audiences')).toBe(0)
    expect(await count('contacts')).toBe(1)
  })
})

describe('erasing a person', () => {
  it('leaves nothing that says who they were, and keeps the numbers and the opt-out', async () => {
    const id = await addContact(teamId, { email: 'ada@example.com', phone: '+15552001234' })
    const kept = await addContact(teamId, { email: 'kept@example.com' })
    const list = await audience()
    await owner.as.post(`/api/v1/audiences/${list}/members`, { add: [id, kept] })
    await insert('communication_suppressions', { team_id: teamId, recipient: 'ada@example.com', channel: 'email', reason: 'unsubscribe', source: 'test', suppressed_at: now() })
    const campaign = await insert('campaigns', { team_id: teamId, name: 'C', type: 'email', status: 'sending', currency: 'USD', timezone: 'UTC' })
    await insert('campaign_sends', { team_id: teamId, campaign_id: campaign, channel: 'email', recipient: 'ada@example.com', idempotency_key: crypto.randomUUID(), status: 'sent' })
    await insert('campaign_recipients', { team_id: teamId, campaign_id: campaign, contact_id: id, channel: 'email', address_hash: 'h', status: 'queued', idempotency_key: 'k', snapshot: JSON.stringify({ address: 'ada@example.com' }) })
    const automation = await insert('automations', { team_id: teamId, name: 'A', status: 'active' }).catch(() => null)
    const run = await insert('automation_runs', { team_id: teamId, automation_id: automation, status: 'waiting', version: 1, subject_type: 'contact', subject_id: String(id), context: JSON.stringify({ email: 'ada@example.com' }), idempotency_key: crypto.randomUUID() })
    const store = await insert('commerce_connections', { team_id: teamId, provider: 'shopify', name: 'S', status: 'active' }).catch(() => null)
    await insert('commerce_events', { team_id: teamId, commerce_connection_id: store, contact_id: id, external_id: 'o1', type: 'order_paid', amount: 500, payload: JSON.stringify({ email: 'ada@example.com' }), occurred_at: now() })
    const app = await insert('connected_apps', { team_id: teamId, name: 'App' }).catch(() => null)
    await insert('app_sends', { team_id: teamId, connected_app_id: app, from_address: 'x', authenticated: 'domain', status: 'sent', subject: 'Hi', recipients: JSON.stringify(['ada@example.com', 'kept@example.com']), suppressed: '[]' })

    const record = await owner.as.post(`/api/v1/contacts/${id}/data`, {})
    expect(record.status).toBe(200)
    expect(await record.json()).toMatchObject({ contact: { email: 'ada@example.com' }, commerce_events: [{ amount: 500, payload: { email: 'ada@example.com' } }], messages: [{ status: 'sent' }] })

    expect((await member.as.delete(`/api/v1/contacts/${id}`)).status).toBe(403)
    expect((await owner.as.delete(`/api/v1/contacts/${id}`)).status).toBe(200)

    const tables = (await sqlRun(`SELECT m.name FROM sqlite_master m WHERE m.type = 'table' AND EXISTS (SELECT 1 FROM pragma_table_info(m.name) c WHERE c.name = 'team_id')`)).map(row => String(row.name))
    const left: string[] = []
    for (const table of tables) {
      const rows = await sqlRun(`SELECT * FROM ${table} WHERE team_id = ?`, [teamId])
      if (/ada@example|5552001234/.test(JSON.stringify(rows)))
        left.push(table)
    }
    expect(left).toEqual(['communication_suppressions'])
    expect(await one('SELECT status FROM automation_runs WHERE id = ?', [run])).toEqual({ status: 'cancelled' })
    expect(await one('SELECT amount FROM commerce_events WHERE team_id = ?', [teamId])).toEqual({ amount: 500 })
    expect(await one('SELECT recipients FROM app_sends WHERE team_id = ?', [teamId])).toEqual({ recipients: '["erased","kept@example.com"]' })
    expect(await one('SELECT status, contact_id FROM campaign_recipients WHERE team_id = ?', [teamId])).toEqual({ status: 'cancelled', contact_id: null })
    expect(await one('SELECT member_count FROM audiences WHERE id = ?', [list])).toEqual({ member_count: 1 })
    expect(await count('data_requests', 'type = ? AND status = ? AND contact_id IS NULL', ['erasure', 'completed'])).toBe(1)
  })
})
