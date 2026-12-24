/** The campaign endpoints, asked over HTTP by people at each role. */
import type { Person } from '../support/people'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { addContact, fakeMailServer, insert, makeTeam, now, one, setAllowance, SETUP_TIMEOUT, used, verifyDomain } from '../support/workspace'

let teamId: number
let owner: Person
let member: Person
let viewer: Person

const statusOf = async (id: number) => (await one('SELECT status FROM campaigns WHERE id = ?', [id])).status

async function makeCampaign(values: Record<string, unknown> = {}): Promise<number> {
  return insert('campaigns', { team_id: teamId, name: 'News', type: 'email', status: 'draft', subject: 'Hello', text: 'Hi.', from_name: 'Shop', from_address: `news@act${teamId}.example`, currency: 'USD', timezone: 'UTC', ...values })
}

beforeAll(async () => {
  await refreshDatabase()
}, SETUP_TIMEOUT)

beforeEach(async () => {
  teamId = await makeTeam()
  await verifyDomain(teamId, `act${teamId}.example`)
  await setAllowance(teamId, 'emails', 100)
  owner = await person(teamId, 'owner')
  member = await person(teamId, 'member')
  viewer = await person(teamId, 'viewer')
  await addContact(teamId, { email: `c${teamId}@example.com` })
})

describe('writing a campaign', () => {
  it('makes a draft, whatever status is asked for', async () => {
    const response = await member.as.post('/api/campaigns', { name: 'Sunday issue', type: 'email', subject: 'Hi', text: 'Hello', status: 'sent', sent_count: 900 })
    expect(response.status).toBe(201)
    const row = await one('SELECT * FROM campaigns WHERE team_id = ? ORDER BY id DESC LIMIT 1', [teamId])
    expect(row).toMatchObject({ name: 'Sunday issue', status: 'draft' })
    expect(Number(row.sent_count)).toBe(0)
    await member.as.patch(`/api/campaigns/${row.id}`, { status: 'sending', name: 'Monday issue' })
    expect(await one('SELECT name, status FROM campaigns WHERE id = ?', [row.id])).toMatchObject({ name: 'Monday issue', status: 'draft' })
  })
})

describe('sending a campaign', () => {
  it('needs an admin or owner', async () => {
    const id = await makeCampaign()
    for (const who of [member, viewer]) {
      for (const action of ['dispatch', 'pause', 'cancel', 'retry'])
        expect((await who.as.post(`/api/v1/campaigns/${id}/${action}`)).status).toBe(403)
    }
    expect(await statusOf(id)).toBe('draft')
  })

  it('is refused with a reason while there is somebody to tell', async () => {
    const cases: Array<[Record<string, unknown>, number, string]> = [
      [{ subject: ' ' }, 422, 'no subject line'],
      [{ text: '' }, 422, 'no message'],
      [{ from_address: null }, 422, 'Choose who this campaign is from'],
      [{ from_address: 'me@elsewhere.example' }, 422, 'is not verified'],
      [{ type: 'sms' }, 402, 'no text allowance'],
      [{ status: 'sent' }, 409, 'cannot dispatch from sent'],
    ]
    await setAllowance(teamId, 'sms_segments', 0)
    for (const [values, status, reason] of cases) {
      const response = await owner.as.post(`/api/v1/campaigns/${await makeCampaign(values)}/dispatch`)
      expect(response.status).toBe(status)
      expect((await response.json<{ error: string }>()).error).toContain(reason)
    }
  })

  it('cannot touch another workspace\'s campaign', async () => {
    const other = await makeTeam()
    const id = await insert('campaigns', { team_id: other, name: 'Theirs', type: 'email', status: 'sending', currency: 'USD', timezone: 'UTC' })
    for (const action of ['dispatch', 'pause', 'cancel', 'retry'])
      expect((await owner.as.post(`/api/v1/campaigns/${id}/${action}`)).status).toBe(404)
    expect(await statusOf(id)).toBe('sending')
  })

  it('at a later time only marks it, and it can be paused and cancelled', async () => {
    const id = await makeCampaign({ scheduled_at: now(3_600_000) })
    const response = await owner.as.post(`/api/v1/campaigns/${id}/dispatch`)
    expect(response.status).toBe(202)
    expect(await response.json()).toMatchObject({ status: 'scheduled', queued: 1 })
    expect(await statusOf(id)).toBe('scheduled')
    expect((await one('SELECT COUNT(*) AS n FROM campaign_recipients WHERE campaign_id = ?', [id])).n).toBe(0)

    expect((await owner.as.post(`/api/v1/campaigns/${id}/pause`)).status).toBe(200)
    expect(await statusOf(id)).toBe('paused')
    expect((await owner.as.post(`/api/v1/campaigns/${id}/cancel`)).status).toBe(200)
    expect(await statusOf(id)).toBe('cancelled')
    expect((await owner.as.post(`/api/v1/campaigns/${id}/dispatch`)).status).toBe(409)

    const trail = await sqlRun('SELECT action FROM audit_events WHERE subject_type = ? AND subject_id = ? ORDER BY id', ['Campaign', String(id)])
    expect(trail.map(row => row.action)).toEqual(['campaign.scheduled', 'campaign.paused', 'campaign.cancelled'])
  })
})

describe('changing a campaign', () => {
  it('changes a draft, by anybody who can write one', async () => {
    const id = await makeCampaign()
    const audienceId = await insert('audiences', { team_id: teamId, name: 'Readers' })
    const at = now(7_200_000)
    const response = await member.as.patch(`/api/campaigns/${id}`, { subject: 'Better', text: 'New words', segment_definition: JSON.stringify({ audienceId }), scheduled_at: at })
    expect(response.status).toBe(200)
    const row = await one('SELECT * FROM campaigns WHERE id = ?', [id])
    expect(row).toMatchObject({ name: 'News', subject: 'Better', text: 'New words' })
    expect(JSON.parse(row.segment_definition)).toEqual({ audienceId })
    expect(new Date(row.scheduled_at).toISOString()).toBe(at)
    expect((await member.as.patch(`/api/campaigns/${id}`, { segment_definition: null, scheduled_at: null })).status).toBe(200)
    expect(await one('SELECT segment_definition, scheduled_at FROM campaigns WHERE id = ?', [id])).toEqual({ segment_definition: null, scheduled_at: null })
    expect((await viewer.as.patch(`/api/campaigns/${id}`, { subject: 'No' })).status).toBe(403)
  })

  it('refuses what could not be sent, and somebody else\'s audience', async () => {
    const id = await makeCampaign()
    const audienceId = await insert('audiences', { team_id: await makeTeam(), name: 'Theirs' })
    for (const change of [{}, { name: 'ab' }, { text: ' ' }, { type: 'push' }, { from_address: 'not an address' }, { scheduled_at: 'soon' }, { segment_definition: { audienceId } }, { segment_definition: { audienceId: -1 } }])
      expect((await member.as.patch(`/api/campaigns/${id}`, change)).status).toBe(422)
    expect(await one('SELECT name, subject, text FROM campaigns WHERE id = ?', [id])).toEqual({ name: 'News', subject: 'Hello', text: 'Hi.' })
  })

  it('leaves one that has gone out as it was', async () => {
    for (const values of [{ status: 'sending' }, { status: 'sent' }, { status: 'scheduled' }, { status: 'paused', snapshot_at: now() }]) {
      const id = await makeCampaign(values)
      expect((await owner.as.patch(`/api/campaigns/${id}`, { text: 'Changed' })).status).toBe(409)
      expect((await owner.as.delete(`/api/campaigns/${id}`)).status).toBe(409)
      expect((await one('SELECT text FROM campaigns WHERE id = ?', [id])).text).toBe('Hi.')
    }
  })

  it('deletes one nobody was sent, in its own workspace only', async () => {
    const id = await makeCampaign()
    const stranger = await person(await makeTeam(), 'owner')
    expect((await stranger.as.delete(`/api/campaigns/${id}`)).status).toBe(404)
    expect((await stranger.as.patch(`/api/campaigns/${id}`, { text: 'Mine' })).status).toBe(404)
    expect((await member.as.delete(`/api/campaigns/${id}`)).status).toBe(200)
    expect(await one('SELECT id FROM campaigns WHERE id = ?', [id])).toBeUndefined()
    // There is no way around it in bulk.
    expect((await owner.as.post('/api/campaigns/bulk-delete', { ids: [await makeCampaign({ status: 'sent' })] })).status).toBeGreaterThanOrEqual(404)
  })
})

describe('looking at a campaign before it goes', () => {
  let server: ReturnType<typeof fakeMailServer>
  beforeEach(() => { server = fakeMailServer() })
  afterEach(() => server.restore())

  it('shows an email as its reader gets it, and stores nothing', async () => {
    const response = await member.as.post('/api/v1/campaigns/preview', { type: 'email', text: 'One <b>two</b>\n\nThree' })
    expect(response.status).toBe(200)
    const { data } = await response.json<{ data: { html: string, text: string, hasMailingAddress: boolean } }>()
    expect(data.html).toContain('<p>One &lt;b&gt;two&lt;/b&gt;</p>')
    expect(data.html).toContain('Unsubscribe')
    expect(data.html).toContain('1 Test Street<br>Los Angeles')
    expect(data.hasMailingAddress).toBe(true)
    expect(await (await member.as.post('/api/v1/campaigns/preview', { type: 'sms', text: 'x'.repeat(200) })).json()).toEqual({ data: { type: 'sms', text: 'x'.repeat(200), segments: 2 } })
    expect((await member.as.post('/api/v1/campaigns/preview', { text: '' })).status).toBe(422)
    expect(server.sent).toEqual([])
  })

  it('sends a test to whoever asks, and only to them', async () => {
    const id = await makeCampaign()
    const response = await member.as.post(`/api/v1/campaigns/${id}/test`, { to: 'victim@example.com', email: 'victim@example.com' })
    expect(response.status).toBe(200)
    const { email } = await one('SELECT email FROM users WHERE id = ?', [member.id])
    expect(await response.json()).toEqual({ sentTo: email })
    expect(server.sent.map(mail => [mail.to, mail.subject])).toEqual([[email, '[Test] Hello']])
    expect(server.sent[0]!.headers).not.toHaveProperty('List-Unsubscribe')
    expect(await statusOf(id)).toBe('draft')
    expect(await used(teamId, 'emails')).toBe(1)
  })

  it('gives the allowance back when a test does not go, and says why one cannot', async () => {
    server.answer = () => ({ success: false, message: '451 try later' })
    expect((await member.as.post(`/api/v1/campaigns/${await makeCampaign()}/test`)).status).toBe(502)
    expect(await used(teamId, 'emails')).toBe(0)
    expect((await member.as.post(`/api/v1/campaigns/${await makeCampaign({ from_address: 'me@elsewhere.example' })}/test`)).status).toBe(422)
    expect((await member.as.post(`/api/v1/campaigns/${await makeCampaign({ type: 'sms' })}/test`)).status).toBe(422)
  })
})
