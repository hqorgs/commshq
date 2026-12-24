/** The campaign endpoints, asked over HTTP by people at each role. */
import type { Person } from '../support/people'
import { beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { addContact, insert, makeTeam, now, one, setAllowance, verifyDomain, SETUP_TIMEOUT } from '../support/workspace'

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
