/** A bounce or complaint, from the mailbox to the send and the workspace it belongs to. */
import { beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { appReturnSource } from '../../app/Hq/standing'
import { recordReturnedMail } from '../../app/Support/returnedMail'
import { JSON_PARAM, sqlRun } from '../../app/Support/sqlRun'
import { insert, makeTeam, now, one, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let other: number
const bounce = (values: { recipient?: string, sendId?: string, fromOwnServer?: boolean }) => ({ kind: 'bounce' as const, status: '5.1.1', detail: '550 No such user', fromOwnServer: false, ...values })
const suppressedIn = async (team: number) => (await sqlRun('SELECT recipient, reason, source FROM communication_suppressions WHERE team_id = ? ORDER BY recipient', [team])).map(row => ({ ...row }))

async function campaignSend(team: number, recipient: string): Promise<{ id: number, uuid: string }> {
  const campaign = await insert('campaigns', { team_id: team, name: 'News', type: 'email', status: 'sent', currency: 'USD', timezone: 'UTC' })
  const uuid = crypto.randomUUID()
  return { uuid, id: await insert('campaign_sends', { uuid, team_id: team, campaign_id: campaign, channel: 'email', recipient, idempotency_key: crypto.randomUUID(), status: 'sent', sent_at: now() }) }
}

async function appSend(team: number, recipients: string[]): Promise<{ uuid: string, app: string }> {
  const app = crypto.randomUUID()
  const appId = await insert('connected_apps', { uuid: app, team_id: team, name: 'Shop', name_key: `shop-${app.slice(0, 8)}` })
  const uuid = crypto.randomUUID()
  await sqlRun(
    `INSERT INTO app_sends (uuid, team_id, connected_app_id, from_address, authenticated, status, recipients, suppressed, subject, created_at) VALUES (?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?)`,
    [uuid, team, appId, 'Shop <a@shop.example>', 'domain', 'sent', JSON.stringify(recipients), '[]', 'Hi', now()],
  )
  return { uuid, app }
}

beforeAll(async () => {
  await refreshDatabase()
}, SETUP_TIMEOUT)
beforeEach(async () => {
  teamId = await makeTeam()
  other = await makeTeam()
})

describe('a returned message', () => {
  it('that names a campaign\'s message suppresses its reader there and nowhere else', async () => {
    const send = await campaignSend(teamId, 'gone@example.com')
    await campaignSend(other, 'gone@example.com')
    expect(await recordReturnedMail(bounce({ sendId: send.uuid, recipient: 'forwarded@elsewhere.example' }))).toBe(1)
    expect(await suppressedIn(teamId)).toEqual([{ recipient: 'gone@example.com', reason: 'bounce', source: 'returned_mail:marketing' }])
    expect(await suppressedIn(other)).toEqual([])
    expect(await one('SELECT status, error FROM campaign_sends WHERE id = ?', [send.id])).toMatchObject({ status: 'bounced', error: '550 No such user' })
  })

  it('that names an automation\'s message suppresses the contact it went to', async () => {
    const contact = await insert('contacts', { team_id: teamId, email: 'Reader@Example.com', status: 'active', source: 'test' })
    const automation = await insert('automations', { team_id: teamId, name: 'Welcome', trigger: '{}', graph: '{}', status: 'active', version: 1 })
    const run = await insert('automation_runs', { team_id: teamId, automation_id: automation, status: 'completed', subject_type: 'contact', subject_id: String(contact), context: '{}', idempotency_key: crypto.randomUUID() })
    const uuid = crypto.randomUUID()
    await insert('automation_step_runs', { uuid, team_id: teamId, automation_run_id: run, node_id: 'a', type: 'send_email', status: 'completed', input: '{}', idempotency_key: crypto.randomUUID() })
    expect(await recordReturnedMail({ kind: 'complaint', sendId: uuid, fromOwnServer: false })).toBe(1)
    expect(await suppressedIn(teamId)).toEqual([{ recipient: 'reader@example.com', reason: 'complaint', source: 'returned_mail:marketing' }])
  })

  it('that names an app\'s message is believed only for an address it went to', async () => {
    const send = await appSend(teamId, ['a@example.com', 'b@example.com'])
    expect(await recordReturnedMail(bounce({ sendId: send.uuid, recipient: 'c@example.com' }))).toBe(0)
    expect(await recordReturnedMail(bounce({ sendId: send.uuid, recipient: 'b@example.com' }))).toBe(1)
    expect(await suppressedIn(teamId)).toEqual([{ recipient: 'b@example.com', reason: 'bounce', source: appReturnSource(send.app) }])
  })

  it('without an id is ignored from outside, whoever it names', async () => {
    await campaignSend(teamId, 'victim@example.com')
    await appSend(other, ['victim@example.com'])
    expect(await recordReturnedMail(bounce({ recipient: 'victim@example.com' }))).toBe(0)
    expect(await recordReturnedMail(bounce({ sendId: crypto.randomUUID(), recipient: 'victim@example.com', fromOwnServer: true }))).toBe(0)
    expect([...await suppressedIn(teamId), ...await suppressedIn(other)]).toEqual([])
  })

  it('without an id, from our own mail server, is matched on the address', async () => {
    const send = await campaignSend(teamId, 'un_der@example.com')
    await campaignSend(teamId, 'unXder@example.com')
    const app = await appSend(other, ['un_der@example.com'])
    expect(await recordReturnedMail(bounce({ recipient: 'un_der@example.com', fromOwnServer: true }))).toBe(2)
    expect((await one('SELECT status FROM campaign_sends WHERE id = ?', [send.id])).status).toBe('bounced')
    expect((await suppressedIn(teamId)).map(row => row.recipient)).toEqual(['un_der@example.com'])
    expect((await suppressedIn(other))[0]).toMatchObject({ source: appReturnSource(app.app) })
  })
})
