/**
 * Campaigns, sent by the real job against real tables. Only the mail server
 * and the SMS provider are stood in for.
 */
import type { FakeMailServer, FakeTwilio } from '../support/workspace'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import DispatchCampaign from '../../app/Jobs/DispatchCampaign'
import DispatchDueCampaigns from '../../app/Jobs/DispatchDueCampaigns'
import { claimDelivery, findCampaign, moveCampaign, requeueFailed } from '../../app/Support/campaignDelivery'
import { sqlRun } from '../../app/Support/sqlRun'
import { addConsent, addContact, fakeMailServer, fakeTwilio, insert, makeTeam, now, one, setAllowance, used, verifyDomain, SETUP_TIMEOUT } from '../support/workspace'

let server: FakeMailServer
let twilio: FakeTwilio
let teamId: number
/** Jobs the sender handed on to itself, instead of a queue. */
let handed: number

const run = (campaignId: number): Promise<any> => (DispatchCampaign as any).handle({ campaignId, teamId })
const campaignRow = (id: number) => one('SELECT * FROM campaigns WHERE id = ?', [id])
const statuses = async (id: number) => (await sqlRun('SELECT status FROM campaign_recipients WHERE campaign_id = ? ORDER BY id', [id])).map(row => row.status)

async function makeCampaign(values: Record<string, unknown> = {}): Promise<number> {
  return insert('campaigns', { team_id: teamId, name: 'News', type: 'email', status: 'sending', subject: 'Hello', text: 'First.\n\nSecond <b>', from_name: 'Shop', from_address: `News@Shop${teamId}.example`, currency: 'USD', timezone: 'UTC', ...values })
}

const realDispatch = (DispatchCampaign as any).dispatch

beforeAll(async () => {
  await refreshDatabase()
  server = fakeMailServer()
  twilio = fakeTwilio()
  ;(DispatchCampaign as any).dispatch = async () => { handed++ }
}, SETUP_TIMEOUT)

afterAll(() => {
  server.restore()
  twilio.restore()
  ;(DispatchCampaign as any).dispatch = realDispatch
})

beforeEach(async () => {
  handed = 0
  server.sent = []
  server.answer = () => ({ success: true })
  twilio.sent = []
  teamId = await makeTeam()
  await verifyDomain(teamId, `shop${teamId}.example`)
  await setAllowance(teamId, 'emails', 1000)
  await setAllowance(teamId, 'sms_segments', 100)
})

describe('an email campaign', () => {
  it('reaches everyone who agreed, once, and counts each one', async () => {
    await addContact(teamId, { email: 'Ann@example.com' })
    await addContact(teamId, { email: 'bob@example.com' })
    await addContact(teamId, { email: 'never-asked@example.com', consent: false })
    const id = await makeCampaign()
    await run(id)

    expect(server.sent.map(mail => mail.to).sort()).toEqual(['ann@example.com', 'bob@example.com'])
    const message = server.sent[0]!
    // Plain text is written as paragraphs, and never as markup.
    expect(message.html).toContain('<p>First.</p>\n<p>Second &lt;b&gt;</p>')
    expect(message.headers['List-Unsubscribe']).toContain('/unsubscribe/')
    // Its bounce comes back to CommsHQ, naming the send.
    expect(message.envelopeFrom).toBeTruthy()
    expect(message.envelopeFrom).not.toContain('.example')
    expect(message.headers['X-CommsHQ-Message']).toMatch(/^[0-9a-f-]{36}$/)

    expect(await used(teamId, 'emails')).toBe(2)
    const campaign = await campaignRow(id)
    expect(campaign).toMatchObject({ status: 'sent', audience_size: 3, status_reason: null })
    expect(await statuses(id)).toEqual(['sent', 'sent', 'suppressed'])

    // Handed the same campaign again, it sends nothing more.
    await moveCampaign(teamId, id, ['sent'], 'sending')
    await run(id)
    expect(server.sent).toHaveLength(2)
  })

  it('writes once to an address two contacts share', async () => {
    await addContact(teamId, { email: 'same@example.com' })
    await addContact(teamId, { email: 'SAME@example.com ' })
    const id = await makeCampaign()
    await run(id)
    expect(server.sent).toHaveLength(1)
    expect(await statuses(id)).toEqual(['sent', 'sent'])
    expect(await used(teamId, 'emails')).toBe(1)
  })

  it('goes only to the audience it is for', async () => {
    const audience = await insert('audiences', { team_id: teamId, name: 'VIP', member_count: 1 })
    const inside = await addContact(teamId, { email: 'in@example.com' })
    await addContact(teamId, { email: 'out@example.com' })
    await insert('audience_memberships', { team_id: teamId, audience_id: audience, contact_id: inside, status: 'active', joined_at: now() })
    const id = await makeCampaign({ segment_definition: JSON.stringify({ audienceId: audience }) })
    await run(id)
    expect(server.sent.map(mail => mail.to)).toEqual(['in@example.com'])
  })

  it('stays paused when it is paused part way', async () => {
    for (let i = 0; i < 5; i++)
      await addContact(teamId, { email: `p${i}@example.com` })
    const id = await makeCampaign()
    // Somebody presses pause while the second message is going out.
    server.answer = () => {
      if (server.sent.length === 1)
        void sqlRun('UPDATE campaigns SET status = ? WHERE id = ?', ['paused', id]).then(() => {})
      return { success: true }
    }
    const result = await run(id)
    expect(result.stopped).toBe(true)
    expect(server.sent.length).toBeLessThan(5)
    expect((await campaignRow(id)).status).toBe('paused')
    expect(handed).toBe(0)
    // A job left in the queue does not start it again either.
    expect(await run(id)).toEqual({ skipped: 'paused' })

    server.answer = () => ({ success: true })
    await moveCampaign(teamId, id, ['paused'], 'sending')
    await run(id)
    expect(new Set(server.sent.map(mail => mail.to)).size).toBe(5)
    expect(server.sent).toHaveLength(5)
  })

  it('sends what the allowance covers, then pauses and says why', async () => {
    await setAllowance(teamId, 'emails', 10, 8)
    for (let i = 0; i < 4; i++)
      await addContact(teamId, { email: `q${i}@example.com` })
    const id = await makeCampaign()
    await run(id)
    expect(server.sent).toHaveLength(2)
    expect(await used(teamId, 'emails')).toBe(10)
    const campaign = await campaignRow(id)
    expect(campaign.status).toBe('paused')
    expect(campaign.status_reason).toContain('used its email allowance')

    await setAllowance(teamId, 'emails', 100)
    await moveCampaign(teamId, id, ['paused'], 'sending')
    await run(id)
    expect(server.sent).toHaveLength(4)
    expect((await campaignRow(id)).status).toBe('sent')
  })

  it('tries a passing failure again later, and gives the allowance back', async () => {
    await addContact(teamId, { email: 'busy@example.com' })
    const id = await makeCampaign()
    server.answer = () => ({ success: false, message: '451 4.7.1 Try again later' })
    await run(id)
    expect(await used(teamId, 'emails')).toBe(0)
    let campaign = await campaignRow(id)
    expect(campaign.status).toBe('sending')
    expect(new Date(campaign.resume_at).getTime()).toBeGreaterThan(Date.now())
    expect(await statuses(id)).toEqual(['queued'])

    // Not before its time.
    await run(id)
    expect((await one('SELECT COUNT(*) AS n FROM delivery_attempts WHERE team_id = ?', [teamId])).n).toBe(1)

    server.answer = () => ({ success: true })
    await sqlRun('UPDATE campaign_recipients SET scheduled_at = ? WHERE campaign_id = ?', [now(-1000), id])
    await run(id)
    campaign = await campaignRow(id)
    expect(campaign.status).toBe('sent')
    expect(server.sent).toHaveLength(1)
  })

  it('gives up on a passing failure after four attempts', async () => {
    await addContact(teamId, { email: 'busy@example.com' })
    const id = await makeCampaign()
    server.answer = () => ({ success: false, message: 'Connection refused' })
    for (let i = 0; i < 4; i++) {
      await sqlRun('UPDATE campaign_recipients SET scheduled_at = NULL WHERE campaign_id = ?', [id])
      await run(id)
    }
    const campaign = await campaignRow(id)
    expect(campaign.status).toBe('failed')
    expect(campaign.status_reason).toBe('None of the messages could be delivered')
    expect(await statuses(id)).toEqual(['failed'])
  })

  it('does not try a refused address again until it is asked to', async () => {
    await addContact(teamId, { email: 'gone@example.com' })
    await addContact(teamId, { email: 'here@example.com' })
    const id = await makeCampaign()
    server.answer = mail => mail.to === 'gone@example.com' ? { success: false, message: '550 5.1.1 No such user' } : { success: true }
    await run(id)
    const campaign = await campaignRow(id)
    expect(campaign.status).toBe('sent')
    expect(campaign.status_reason).toBe('1 message could not be delivered')
    expect(await used(teamId, 'emails')).toBe(1)

    expect(await requeueFailed(teamId, id)).toBe(1)
    await moveCampaign(teamId, id, ['sent'], 'sending')
    server.answer = () => ({ success: true })
    await run(id)
    expect(server.sent.map(mail => mail.to).sort()).toEqual(['gone@example.com', 'here@example.com'])
  })

  it('never sends again what a dead worker may have sent', async () => {
    await addContact(teamId, { email: 'maybe@example.com' })
    const id = await makeCampaign()
    const claim = await claimDelivery((await findCampaign(teamId, id))!, 'maybe@example.com')
    expect(claim.state).toBe('claimed')
    // Fresh: another worker is on it, so this one waits.
    await run(id)
    expect(server.sent).toHaveLength(0)
    expect((await campaignRow(id)).status).toBe('sending')

    await sqlRun('UPDATE campaign_sends SET updated_at = ? WHERE campaign_id = ?', [now(-20 * 60_000), id])
    await sqlRun('UPDATE campaign_recipients SET scheduled_at = NULL WHERE campaign_id = ?', [id])
    await run(id)
    expect(server.sent).toHaveLength(0)
    expect(await statuses(id)).toEqual(['failed'])
    expect(await requeueFailed(teamId, id)).toBe(0)
  })

  it('is paused when its domain is not verified', async () => {
    await addContact(teamId, { email: 'a@example.com' })
    const id = await makeCampaign({ from_address: 'me@elsewhere.example' })
    await run(id)
    expect(server.sent).toHaveLength(0)
    expect(await campaignRow(id)).toMatchObject({ status: 'paused', status_reason: 'The domain of me@elsewhere.example is not verified' })
  })

  it('says so when nobody agreed to it', async () => {
    await addContact(teamId, { email: 'a@example.com', consent: false })
    const id = await makeCampaign()
    await run(id)
    expect(await campaignRow(id)).toMatchObject({ status: 'failed', status_reason: 'Nobody in this audience has agreed to receive email' })
  })

  it('is not stopped by a second signup that was never confirmed', async () => {
    await addContact(teamId, { email: 'twice@example.com' })
    await addConsent(teamId, 'email', 'twice@example.com', 'requested', now())
    const id = await makeCampaign()
    await run(id)
    expect(server.sent).toHaveLength(1)
  })

  it('holds a new domain to its daily limit without giving up', async () => {
    const other = await insert('campaigns', { team_id: teamId, name: 'Earlier', type: 'email', status: 'sent', currency: 'USD', timezone: 'UTC' })
    for (let i = 0; i < 500; i++)
      await insert('campaign_sends', { team_id: teamId, campaign_id: other, channel: 'email', recipient: `e${i}@example.com`, idempotency_key: crypto.randomUUID(), status: 'sent', sent_at: now(-3_600_000) })
    await addContact(teamId, { email: 'a@example.com' })
    const id = await makeCampaign()
    expect(await run(id)).toEqual({ held: 'daily limit' })
    const campaign = await campaignRow(id)
    expect(campaign.status).toBe('sending')
    expect(campaign.status_reason).toContain('limited number of people a day')
  })
})

describe('an SMS campaign', () => {
  /** A place where it is the middle of the day, and one where it is the middle of the night, whenever this runs. */
  const zoneAt = (hour: number): string => {
    const offset = (hour - new Date().getUTCHours() + 24) % 24
    return offset <= 12 ? `Etc/GMT${offset === 0 ? '' : `-${offset}`}` : `Etc/GMT+${24 - offset}`
  }

  it('texts those who are awake, holds the rest until morning, and counts segments', async () => {
    await addContact(teamId, { phone: '(415) 555-0101', properties: { timezone: zoneAt(13) } })
    await addContact(teamId, { phone: '+14155550102', properties: { timezone: zoneAt(2) } })
    const id = await makeCampaign({ type: 'sms', subject: null, from_address: null, text: 'x'.repeat(200) })
    await run(id)
    expect(twilio.sent.map(text => text.to)).toEqual(['+14155550101'])
    expect(await used(teamId, 'sms_segments')).toBe(2)
    expect(await statuses(id)).toEqual(['sent', 'queued'])
    const campaign = await campaignRow(id)
    expect(campaign.status).toBe('sending')
    const hours = (new Date(campaign.resume_at).getTime() - Date.now()) / 3_600_000
    expect(hours).toBeGreaterThan(4)
    expect(hours).toBeLessThan(7)
  })
})

describe('the scheduler', () => {
  it('starts what is due and what has gone quiet, and leaves the rest', async () => {
    await sqlRun('UPDATE campaigns SET status = ?', ['sent'])
    await makeCampaign({ status: 'scheduled', scheduled_at: now(-1000) })
    await makeCampaign({ status: 'scheduled', scheduled_at: now(3_600_000) })
    await makeCampaign({ status: 'sending', updated_at: now(-10 * 60_000) })
    await makeCampaign({ status: 'sending' })
    await makeCampaign({ status: 'sending', updated_at: now(-10 * 60_000), resume_at: now(3_600_000) })
    await makeCampaign({ status: 'paused', updated_at: now(-10 * 60_000) })
    expect(await (DispatchDueCampaigns as any).handle()).toEqual({ queued: 2 })
    expect(handed).toBe(2)
  })

  it('does not start a scheduled campaign early', async () => {
    await addContact(teamId, { email: 'a@example.com' })
    const id = await makeCampaign({ status: 'scheduled', scheduled_at: now(3_600_000) })
    expect(await run(id)).toEqual({ skipped: 'not due' })
    expect((await campaignRow(id)).status).toBe('scheduled')
  })
})
