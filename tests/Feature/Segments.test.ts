/** Segments: who their rules find, who may change them, and a campaign sent to one. */
import type { Person } from '../support/people'
import type { FakeMailServer } from '../support/workspace'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import DispatchCampaign from '../../app/Jobs/DispatchCampaign'
import { findCampaign, snapshotAudience } from '../../app/Support/campaignDelivery'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { addContact, fakeMailServer, insert, makeTeam, now, one, setAllowance, SETUP_TIMEOUT, verifyDomain } from '../support/workspace'

const DAY = 86_400_000
let teamId: number
let member: Person
let viewer: Person
let server: FakeMailServer

const save = (body: object, id?: number) => id ? member.as.patch(`/api/v1/segments/${id}`, body) : member.as.post('/api/v1/segments', body)
/** The first names some rules find, in order. */
async function found(rules: object[], match_type = 'all'): Promise<string[]> {
  const response = await member.as.post('/api/v1/segments/preview', { match_type, rules })
  expect(response.status).toBe(200)
  const { data } = await response.json() as { data: { count: number, sample: { name: string }[] } }
  expect(data.count).toBe(data.sample.length)
  return data.sample.map(entry => entry.name).sort()
}
async function contact(name: string, values: Record<string, unknown> = {}): Promise<number> {
  const id = await addContact(teamId, { email: `${name.toLowerCase()}@${name === 'Ada' ? 'engines' : 'example'}.com` })
  const entries = Object.entries({ first_name: name, ...values })
  await sqlRun(`UPDATE contacts SET ${entries.map(([column]) => `${column} = ?`).join(', ')} WHERE id = ?`, [...entries.map(([, value]) => value), id])
  return id
}

beforeAll(async () => {
  await refreshDatabase()
  server = fakeMailServer()
}, SETUP_TIMEOUT)
afterAll(() => server.restore())
beforeEach(async () => {
  teamId = await makeTeam()
  member = await person(teamId, 'member')
  viewer = await person(teamId, 'viewer')
  server.sent.length = 0
})

describe('rules', () => {
  it('find people by list, age, source, address, orders, campaigns and answers', async () => {
    const ada = await contact('Ada', { source: 'form:abc', properties: JSON.stringify({ company: 'Analytical Engines', size: 12 }) })
    const bo = await contact('Bo', { source: 'import:1', created_at: now(-40 * DAY), properties: JSON.stringify(JSON.stringify({ company: '100% Bo' })) })
    await contact('Cy', { source: 'dashboard', properties: null })
    await contact('Gone', { status: 'unsubscribed', source: 'form:abc' })
    const audience = await insert('audiences', { team_id: teamId, name: 'VIP', member_count: 0 })
    await insert('audience_memberships', { team_id: teamId, audience_id: audience, contact_id: ada, status: 'active', joined_at: now() })
    await insert('audience_memberships', { team_id: teamId, audience_id: audience, contact_id: bo, status: 'unsubscribed', joined_at: now() })
    const store = await insert('commerce_connections', { team_id: teamId, provider: 'shopify', name: 'Shop', status: 'active' })
    await insert('commerce_events', { team_id: teamId, commerce_connection_id: store, contact_id: bo, external_id: 'o1', type: 'order_paid', payload: '{}', occurred_at: now(-20 * DAY) })
    const campaign = await insert('campaigns', { team_id: teamId, name: 'Old', type: 'email', status: 'sent', currency: 'USD', timezone: 'UTC' })
    await insert('campaign_recipients', { team_id: teamId, campaign_id: campaign, contact_id: ada, channel: 'email', address_hash: 'h', status: 'sent', idempotency_key: 'k', snapshot: '{}', updated_at: now(-5 * DAY) })

    const cases: Array<[object, string[]]> = [
      [{ field: 'audience', operator: 'equals', value: audience }, ['Ada']],
      [{ field: 'audience', operator: 'not_equals', value: audience }, ['Bo', 'Cy']],
      [{ field: 'added', operator: 'less_than', value: 30 }, ['Ada', 'Cy']],
      [{ field: 'added', operator: 'greater_than', value: 30 }, ['Bo']],
      [{ field: 'source', operator: 'equals', value: 'form' }, ['Ada']],
      [{ field: 'source', operator: 'not_equals', value: 'form' }, ['Bo', 'Cy']],
      [{ field: 'email', operator: 'contains', value: '@Engines.com' }, ['Ada']],
      [{ field: 'email', operator: 'contains', value: '_' }, []],
      [{ field: 'ordered', operator: 'exists', value: null }, ['Bo']],
      [{ field: 'ordered', operator: 'exists', value: 10 }, []],
      [{ field: 'ordered', operator: 'not_exists', value: 10 }, ['Ada', 'Bo', 'Cy']],
      [{ field: 'campaign', operator: 'exists', value: 7 }, ['Ada']],
      [{ field: 'campaign', operator: 'not_exists', value: null }, ['Bo', 'Cy']],
      [{ field: 'answer:company', operator: 'contains', value: 'engines' }, ['Ada']],
      [{ field: 'answer:size', operator: 'equals', value: '12' }, ['Ada']],
      [{ field: 'answer:size', operator: 'not_exists' }, ['Bo', 'Cy']],
    ]
    for (const [rule, people] of cases)
      expect([rule, await found([rule])]).toEqual([rule, people])

    const both = [{ field: 'source', operator: 'equals', value: 'form' }, { field: 'ordered', operator: 'exists', value: null }]
    expect(await found(both)).toEqual([])
    expect(await found(both, 'any')).toEqual(['Ada', 'Bo'])
  })

  it('that make no sense are refused in words', async () => {
    const theirs = await insert('audiences', { team_id: await makeTeam(), name: 'Theirs', member_count: 0 })
    const cases: Array<[unknown, string]> = [
      [[], 'at least one rule'],
      [Array.from({ length: 11 }, () => ({ field: 'added', operator: 'less_than', value: 1 })), 'up to 10'],
      [[{ field: 'constructor', operator: 'equals', value: 1 }], 'does not know'],
      [[{ field: 'answer:a"b', operator: 'exists' }], 'does not know'],
      [[{ field: 'email', operator: 'equals', value: 'x' }], 'does not fit'],
      [[{ field: 'added', operator: 'less_than', value: '1 OR 1=1' }], 'number of days'],
      [[{ field: 'source', operator: 'equals', value: 'toString' }], 'where the contacts came from'],
      [[{ field: 'audience', operator: 'equals', value: theirs }], 'not in this workspace'],
    ]
    for (const [rules, words] of cases) {
      const response = await save({ name: 'X', rules })
      expect(response.status).toBe(422)
      expect((await response.json() as { error: string }).error).toContain(words)
    }
  })
})

describe('a segment', () => {
  const rules = [{ field: 'added', operator: 'less_than', value: 30 }]

  it('is saved with its rules, listed with its size, changed whole and deleted', async () => {
    await contact('Ada')
    const made = await save({ name: ' New people ', rules, match_type: 'any' })
    expect(made.status).toBe(201)
    const { data } = await made.json() as { data: { id: number } }
    expect((await save({ name: 'New people', rules })).status).toBe(409)
    await contact('Bo')
    const list = await (await viewer.as.get('/api/v1/segments')).json() as { data: object[], can: object }
    expect(list).toMatchObject({ total: 1, can: { write: false }, data: [{ id: data.id, name: 'New people', match_type: 'any', rules, people: 2 }] })

    const changed = [{ field: 'email', operator: 'contains', value: 'ada' }, { field: 'answer:company', operator: 'exists', value: null }]
    expect((await save({ name: 'Adas', description: 'All of them', rules: changed }, data.id)).status).toBe(200)
    expect((await (await member.as.get('/api/v1/segments')).json() as { data: object[] }).data).toMatchObject([{ name: 'Adas', match_type: 'all', rules: changed, people: 0 }])

    expect((await viewer.as.delete(`/api/v1/segments/${data.id}`)).status).toBe(403)
    const stranger = await person(await makeTeam(), 'owner')
    expect((await stranger.as.delete(`/api/v1/segments/${data.id}`)).status).toBe(404)
    expect((await stranger.as.patch(`/api/v1/segments/${data.id}`, { name: 'Mine', rules })).status).toBe(404)
    expect((await member.as.delete(`/api/v1/segments/${data.id}`)).status).toBe(200)
    expect(Number((await one('SELECT COUNT(*) AS n FROM segment_rules WHERE team_id = ?', [teamId])).n)).toBe(0)
  })

  it('an audience in its rules cannot be deleted from under it', async () => {
    const audience = await insert('audiences', { team_id: teamId, name: 'VIP', member_count: 0 })
    await save({ name: 'Not VIP', rules: [{ field: 'audience', operator: 'not_equals', value: audience }] })
    const response = await member.as.delete(`/api/v1/audiences/${audience}`)
    expect(response.status).toBe(409)
    expect((await response.json() as { error: string }).error).toContain('Not VIP')
  })
})

describe('a campaign to a segment', () => {
  it('goes to who is in it when it starts, and to nobody once the segment is gone', async () => {
    await verifyDomain(teamId, `seg${teamId}.example`)
    await setAllowance(teamId, 'emails', 100)
    await contact('Ada')
    await contact('Bo')
    const { data } = await (await save({ name: 'Adas', rules: [{ field: 'email', operator: 'contains', value: 'ada' }] })).json() as { data: { id: number } }
    const id = await insert('campaigns', { team_id: teamId, name: 'News', type: 'email', status: 'draft', subject: 'Hello', text: 'Hi.', from_name: 'Shop', from_address: `news@seg${teamId}.example`, currency: 'USD', timezone: 'UTC' })
    expect((await member.as.patch(`/api/campaigns/${id}`, { segment_definition: { audienceId: 1, segmentId: data.id } })).status).toBe(422)
    expect((await member.as.patch(`/api/campaigns/${id}`, { segment_definition: { segmentId: 999_999 } })).status).toBe(422)
    expect((await member.as.patch(`/api/campaigns/${id}`, { segment_definition: { segmentId: data.id } })).status).toBe(200)
    expect((await member.as.delete(`/api/v1/segments/${data.id}`)).status).toBe(409)

    const owner = await person(teamId, 'owner')
    const sent = await owner.as.post(`/api/v1/campaigns/${id}/dispatch`)
    expect(await sent.json()).toMatchObject({ queued: 1 })
    await DispatchCampaign.handle({ campaignId: id, teamId })
    expect(server.sent.map(mail => mail.to)).toEqual(['ada@engines.com'])

    // Written by some other way than the page: still nobody, never everybody.
    const orphan = await insert('campaigns', { team_id: teamId, name: 'Orphan', type: 'email', status: 'draft', subject: 'Hello', text: 'Hi.', from_address: `news@seg${teamId}.example`, segment_definition: '{"segmentId":999999}', currency: 'USD', timezone: 'UTC' })
    const refused = await owner.as.post(`/api/v1/campaigns/${orphan}/dispatch`)
    expect(refused.status).toBe(422)
    expect((await refused.json() as { error: string }).error).toContain('was deleted')
    expect(await snapshotAudience((await findCampaign(teamId, orphan))!)).toBe(0)
  })
})
