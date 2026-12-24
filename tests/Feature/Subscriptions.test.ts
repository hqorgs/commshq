/** Signing up, confirming, leaving and coming back, over HTTP, as a stranger's browser does it. */
import type { FakeMailServer, FakeTwilio } from '../support/workspace'
import { createHmac } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { config } from '@stacksjs/config'
import { RateLimiter } from '@stacksjs/auth'
import { route } from '@stacksjs/router'
import { refreshDatabase } from '@stacksjs/testing/database'
import { http } from '@stacksjs/testing/feature'
import { consentAllows } from '../../app/Support/emailDelivery'
import { publicUrl } from '../../app/Support/publicUrl'
import { createPublicToken } from '../../app/Support/signedToken'
import { sqlRun } from '../../app/Support/sqlRun'
import { embedCode } from '../../resources/data/form-settings'
import { loadRoutes } from '../support/people'
import { addConsent, addContact, fakeMailServer, fakeTwilio, insert, makeTeam, now, one, setAllowance, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let server: FakeMailServer
let twilio: FakeTwilio
const realLimited = RateLimiter.isRateLimited

const json = { accept: 'application/json' }
const count = async (sql: string, params: unknown[]) => Number((await one(`SELECT COUNT(*) AS n FROM ${sql}`, params)).n)

async function makeForm(values: { doubleOptIn?: boolean, document?: object, audienceId?: number } = {}): Promise<string> {
  const uuid = crypto.randomUUID()
  await insert('form_definitions', { uuid, team_id: teamId, name: 'Newsletter', slug: `f-${uuid.slice(0, 8)}`, kind: 'inline', status: 'active', double_opt_in: values.doubleOptIn ?? true, schema_document: JSON.stringify(values.document ?? {}), audience_id: values.audienceId ?? null })
  return uuid
}
const submit = (form: string, body: object) => http.post(`/forms/${form}/submit`, { headers: json, body })
/** The path in the last confirmation sent to an address. */
const confirmPath = (to: string) => /\/confirm\/[\w.-]+/.exec(server.sent.findLast(mail => mail.to === to)?.text ?? '')?.[0] ?? ''

beforeAll(async () => {
  await refreshDatabase()
  await loadRoutes()
  server = fakeMailServer()
  twilio = fakeTwilio()
  RateLimiter.isRateLimited = async () => false
}, SETUP_TIMEOUT)
afterAll(() => {
  server.restore()
  twilio.restore()
  RateLimiter.isRateLimited = realLimited
})
beforeEach(async () => {
  teamId = await makeTeam()
  server.sent.length = 0
  twilio.sent.length = 0
})

describe('a signup', () => {
  it('is confirmed by the button, not by opening the link', async () => {
    const audience = await insert('audiences', { team_id: teamId, name: 'News', member_count: 0 })
    const form = await makeForm({ audienceId: audience, document: { listName: 'The Shop', fields: ['email', { name: 'company' }, 'password'] } })
    const response = await submit(form, { email: 'Ada@Example.com', firstName: 'Ada', company: 'Engines', password: 'secret', other: 'x' })
    expect(response.status).toBe(202)
    const submission = await one('SELECT payload FROM form_submissions WHERE team_id = ?', [teamId])
    expect(JSON.parse(String(submission.payload))).toEqual({ email: 'ada@example.com', firstName: 'Ada', company: 'Engines' })

    const link = confirmPath('ada@example.com')
    const page = await http.get(link, { headers: { accept: 'text/html' } })
    expect(await page.text()).toContain('Confirm subscription</button>')
    expect(await consentAllows(teamId, 'email', 'ada@example.com')).toBe(false)

    expect(await (await http.post(link, {})).text()).toContain('Emails from The Shop will go to ada@example.com')
    expect(await consentAllows(teamId, 'email', 'ada@example.com')).toBe(true)
    expect(Number((await one('SELECT member_count FROM audiences WHERE id = ?', [audience])).member_count)).toBe(1)
    // The page knows it was done, and doing it again changes nothing.
    expect(await (await http.get(link)).text()).toContain('Your subscription is confirmed')
    await http.post(link, {})
    expect(await count('consent_events WHERE team_id = ? AND action = ?', [teamId, 'confirmed'])).toBe(1)
  })

  it('ends on the form\'s own page when it names one', async () => {
    const form = await makeForm({ document: { successUrl: 'https://shop.example/thanks' } })
    await submit(form, { email: 'own@example.com' })
    const done = await http.post(confirmPath('own@example.com'), {})
    expect(done.status).toBe(303)
    expect(done.headers.get('location')).toBe('https://shop.example/thanks')
  })

  it('works from the code the forms page gives out, with no script on the page', async () => {
    const document = { listName: 'The Shop', allowedOrigins: ['https://shop.example'], fields: [{ name: 'email' }, { name: 'firstName' }, { name: 'company', label: 'Company' }] }
    const form = await makeForm({ document })
    const code = embedCode({ origin: 'https://commshq.org', submitPath: `/forms/${form}/submit`, name: 'Newsletter', document })
    const path = new URL(/action="([^"]+)"/.exec(code)![1]).pathname
    const names = [...code.matchAll(/<input[^>]* name="([^"]+)"/g)].map(match => match[1])
    expect(names).toEqual(['email', 'firstName', 'company'])
    const post = (origin: string, to = path) => route.handleRequest(new Request(`http://127.0.0.1:3031${to}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'accept': 'text/html,application/xhtml+xml', origin }, body: new URLSearchParams({ email: 'page@example.com', firstName: 'Ada', company: 'Engines' }).toString() }))

    const page = await post('https://shop.example')
    expect(page.headers.get('content-type')).toContain('text/html')
    expect(await page.text()).toContain('Check your inbox')
    expect(JSON.parse(String((await one('SELECT payload FROM form_submissions WHERE team_id = ?', [teamId])).payload))).toMatchObject({ firstName: 'Ada', company: 'Engines' })

    // Refusals are pages too: there is no script to read anything else.
    const refused = await post('https://other.example')
    expect([refused.status, refused.headers.get('content-type')]).toEqual([403, 'text/html; charset=utf-8'])
    const closed = await post('https://shop.example', `/forms/${crypto.randomUUID()}/submit`)
    expect(closed.status).toBe(404)
    expect(await closed.text()).toContain('This form is closed')
  })

  it('for somebody already subscribed does not unsubscribe them', async () => {
    await addContact(teamId, { email: 'reader@example.com' })
    await submit(await makeForm(), { email: 'reader@example.com' })
    expect(await consentAllows(teamId, 'email', 'reader@example.com')).toBe(true)
  })

  it('to a single opt-in form cannot put back somebody who left', async () => {
    const contact = await addContact(teamId, { email: 'left@example.com' })
    const form = await makeForm({ doubleOptIn: false })
    const token = createPublicToken({ teamId, contactId: contact, channel: 'email', purpose: 'unsubscribe', expiresAt: Date.now() + 60_000 }, String(config.app.key))
    await http.post(`/unsubscribe/${token}`, { headers: json })
    expect(await (await submit(form, { email: 'left@example.com' })).json()).toMatchObject({ confirmationRequired: true })
    expect(await consentAllows(teamId, 'email', 'left@example.com')).toBe(false)
    await http.post(confirmPath('left@example.com'), {})
    expect(await consentAllows(teamId, 'email', 'left@example.com')).toBe(true)

    // Anybody else is in at once.
    expect(await (await submit(form, { email: 'new@example.com' })).json()).toMatchObject({ confirmationRequired: false })
    expect(await consentAllows(teamId, 'email', 'new@example.com')).toBe(true)
  })

  it('for an address that reported spam sends nothing, and does not say why', async () => {
    await insert('communication_suppressions', { team_id: teamId, channel: 'email', recipient: 'angry@example.com', reason: 'complaint', source: 'returned_mail:marketing', suppressed_at: now() })
    expect((await submit(await makeForm(), { email: 'angry@example.com' })).status).toBe(202)
    expect(server.sent).toHaveLength(0)
  })
})

describe('an automation waiting for a new subscriber', () => {
  it('starts once somebody is in, by either way in, and not before', async () => {
    const graph = JSON.stringify({ sender_identity_id: null, nodes: [{ id: 'a', type: 'delay', config: { seconds: 3600 } }], edges: [] })
    const automation = await insert('automations', { team_id: teamId, name: 'Welcome', status: 'active', version: 1, trigger: '{"type":"subscriber_joined"}', graph })
    await insert('automation_versions', { team_id: teamId, automation_id: automation, version: 1, graph, checksum: 'x', published_by: 1, published_at: now() })
    const runs = () => count('automation_runs WHERE automation_id = ?', [automation])
    await submit(await makeForm(), { email: 'double@example.com' })
    expect(await runs()).toBe(0)
    await http.post(confirmPath('double@example.com'), {})
    expect(await runs()).toBe(1)
    await submit(await makeForm({ doubleOptIn: false }), { email: 'single@example.com' })
    expect(await runs()).toBe(2)
  })
})

describe('the preference page', () => {
  it('stops email everywhere, and asks before starting it again', async () => {
    const contact = await addContact(teamId, { email: 'p@example.com', phone: '+13105550101' })
    const audience = await insert('audiences', { team_id: teamId, name: 'News', member_count: 1 })
    await insert('audience_memberships', { team_id: teamId, audience_id: audience, contact_id: contact, status: 'active', joined_at: now() })
    const token = createPublicToken({ teamId, contactId: contact, channel: 'email', purpose: 'unsubscribe', expiresAt: Date.now() + 60_000 }, String(config.app.key))
    const page = await (await http.get(`/unsubscribe/${token}`, { headers: { accept: 'text/html' } })).text()
    const path = /\/preferences\/[\w.%-]+/.exec(page)![0]
    expect(await (await http.get(path, { headers: json })).json()).toMatchObject({ channels: { email: { enabled: true }, sms: { enabled: true } } })

    await http.post(path, { headers: json, body: { email: 'disabled', sms: 'enabled' } })
    expect(await consentAllows(teamId, 'email', 'p@example.com')).toBe(false)
    expect((await one('SELECT status FROM audience_memberships WHERE contact_id = ?', [contact])).status).toBe('unsubscribed')

    expect(await (await http.post(path, { headers: json, body: { email: 'enabled' } })).json()).toMatchObject({ emailConfirmationRequired: true })
    expect(await consentAllows(teamId, 'email', 'p@example.com')).toBe(false)
    await http.post(confirmPath('p@example.com'), {})
    expect(await consentAllows(teamId, 'email', 'p@example.com')).toBe(true)
  })

  it('is a page of the list\'s own, and says what happens next', async () => {
    const browser = { Accept: 'text/html' }
    const contact = await addContact(teamId, { email: 'page@example.com' })
    await addConsent(teamId, 'email', 'page@example.com', 'confirmed')
    const token = createPublicToken({ teamId, contactId: contact, channel: 'email', purpose: 'preferences', expiresAt: Date.now() + 60_000 }, String(config.app.key))
    const page = await (await http.get(`/preferences/${token}`, { headers: browser })).text()
    expect(page).toContain('page@example.com')
    expect(page).toContain('value="enabled" checked')
    expect(page).not.toContain('Texts')
    expect(page).not.toContain('CommsHQ')

    const save = async (email: string) => (await http.post(`/preferences/${token}`, { headers: browser, body: { email } })).text()
    expect(await save('disabled')).toContain('They count from now on.')
    expect(await save('enabled')).toContain('We sent a link to page@example.com')

    const opened = async () => (await http.get(confirmPath('page@example.com'), { headers: browser })).text()
    expect(await opened()).toContain('Confirm your subscription')
    const done = await (await http.post(confirmPath('page@example.com'), { headers: browser })).text()
    expect(done).toContain('Your subscription is confirmed')
    expect(done).not.toContain('CommsHQ')
    expect(await opened()).toContain('Your subscription is confirmed')
  })

  it('answers a dead link with a page to a person, and JSON to a script', async () => {
    for (const path of ['/preferences/nope', '/unsubscribe/nope']) {
      for (const verb of ['get', 'post'] as const) {
        const answer = await http[verb](path, { headers: { Accept: 'text/html' } } as any)
        expect(answer.status).toBe(400)
        expect(await answer.text()).toContain('This link has expired')
      }
      expect((await http.post(path, { headers: json })).headers.get('content-type')).toContain('json')
    }
  })
})

describe('a text back', () => {
  /** A request signed the way Twilio signs one: the address it was given, then each field and value in order. */
  function fromTwilio(path: string, fields: Record<string, string>, token = 'test-token') {
    const signature = createHmac('sha1', token).update(publicUrl(path) + Object.keys(fields).sort().map(key => key + fields[key]).join('')).digest('base64')
    return route.handleRequest(new Request(`http://127.0.0.1:3031${path}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-twilio-signature': signature }, body: new URLSearchParams(fields).toString() }))
  }
  const reply = (from: string, body: string, more: Record<string, string> = {}) => fromTwilio('/api/webhooks/twilio/inbound', { From: from, Body: body, MessageSid: `SM${crypto.randomUUID()}`, ...more })

  it('is refused unless Twilio signed it', async () => {
    expect((await fromTwilio('/api/webhooks/twilio/inbound', { From: '+13105550102', Body: 'STOP', MessageSid: 'SM1' }, 'wrong')).status).toBe(401)
    expect((await fromTwilio('/api/webhooks/twilio/status', { MessageStatus: 'delivered' }, 'wrong')).status).toBe(401)
  })

  it('of STOP reaches every workspace that texts the number, and START undoes it', async () => {
    const phone = '+13105550103'
    const other = await makeTeam()
    const third = await makeTeam()
    for (const team of [teamId, other])
      await addConsent(team, 'sms', phone, 'confirmed')
    // This one was left on its own preference page, which START is no answer to.
    await addConsent(third, 'sms', phone, 'revoked')
    await insert('communication_suppressions', { team_id: third, channel: 'sms', recipient: phone, reason: 'unsubscribe', source: 'preference_center', suppressed_at: now() })

    expect(await (await reply(phone, 'Stop.')).text()).toContain('unsubscribed')
    for (const team of [teamId, other])
      expect(await consentAllows(team, 'sms', phone)).toBe(false)
    expect(await (await reply(phone, 'START')).text()).toContain('resubscribed')
    for (const team of [teamId, other])
      expect(await consentAllows(team, 'sms', phone)).toBe(true)
    expect(await consentAllows(third, 'sms', phone)).toBe(false)
  })

  it('of YES answers the form that asked, and nothing else', async () => {
    await setAllowance(teamId, 'sms_segments', 10)
    const form = await makeForm({ document: { listName: 'The Shop', smsOptIn: true } })
    const phone = '+13105550104'
    // Without the box ticked the number is kept and never texted.
    await submit(form, { email: 'a@example.com', phone: '(310) 555-0109' })
    expect(twilio.sent).toHaveLength(0)
    expect(await (await submit(form, { email: 'b@example.com', phone: '(310) 555-0104', smsConsent: 'on' })).json()).toMatchObject({ smsConfirmationRequired: true })
    await submit(form, { email: 'b@example.com', phone: '(310) 555-0104', smsConsent: 'on' })
    expect(twilio.sent.map(text => text.to)).toEqual([phone])
    expect(twilio.sent[0]!.body).toContain('The Shop: reply YES')
    expect(await consentAllows(teamId, 'sms', phone)).toBe(false)
    await reply(phone, 'Yes')
    expect(await consentAllows(teamId, 'sms', phone)).toBe(true)
    // Said again, or by a stranger, it is only a word.
    expect(await (await reply(phone, 'yes that works')).text()).not.toContain('<Message>')
    expect(await (await reply('+13105550199', 'YES')).text()).not.toContain('<Message>')
  })

  it('says what became of a text, even before the send was written down', async () => {
    const campaign = await insert('campaigns', { team_id: teamId, name: 'T', type: 'sms', status: 'sending', currency: 'USD', timezone: 'UTC' })
    const made = async (recipient: string, status: string) => {
      const uuid = crypto.randomUUID()
      await insert('campaign_sends', { uuid, team_id: teamId, campaign_id: campaign, channel: 'sms', recipient, idempotency_key: uuid, status })
      return uuid
    }
    const report = (ref: string, fields: Record<string, string>) => fromTwilio(`/api/webhooks/twilio/status?ref=${ref}`, { MessageSid: 'SM1', ...fields })
    const statusOf = async (uuid: string) => (await one('SELECT status FROM campaign_sends WHERE uuid = ?', [uuid])).status

    const early = await made('+13105550105', 'sending')
    expect((await report(early, { MessageStatus: 'delivered', To: '+13105550105' })).status).toBe(204)
    expect(await statusOf(early)).toBe('delivered')
    const { markSent } = await import('../../app/Support/campaignDelivery')
    await markSent(Number((await one('SELECT id FROM campaign_sends WHERE uuid = ?', [early])).id), { messageId: 'SM1', segments: 1 })
    expect(await one('SELECT status, provider_message_id FROM campaign_sends WHERE uuid = ?', [early])).toMatchObject({ status: 'delivered', provider_message_id: 'SM1' })

    const gone = await made('+13105550106', 'sent')
    await report(gone, { MessageStatus: 'undelivered', ErrorCode: '30005', To: '+13105550106' })
    expect(await statusOf(gone)).toBe('undelivered')
    expect(await sqlRun('SELECT recipient, reason FROM communication_suppressions WHERE team_id = ?', [teamId])).toMatchObject([{ recipient: '+13105550106', reason: 'carrier' }])
  })
})
