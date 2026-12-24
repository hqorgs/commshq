/** What each role may do in a workspace, over HTTP, and the settings only some may change. */
import type { Person } from '../support/people'
import { beforeAll, describe, expect, it } from 'bun:test'
import { route } from '@stacksjs/router'
import { refreshDatabase } from '@stacksjs/testing/database'
import { withUnsubscribe } from '../../app/Mail/unsubscribe'
import { person } from '../support/people'
import { addContact, insert, makeTeam, one, setAllowance, SETUP_TIMEOUT, verifyDomain } from '../support/workspace'

let teamId: number
let viewer: Person
let member: Person
let owner: Person

beforeAll(async () => {
  await refreshDatabase()
  teamId = await makeTeam()
  viewer = await person(teamId, 'viewer')
  member = await person(teamId, 'member')
  owner = await person(teamId, 'owner')
}, SETUP_TIMEOUT)

/** Writes that are not a workspace's: an app's own key authorizes them, or they only choose which workspace to look at. */
const NOT_A_WORKSPACE_WRITE = /^\/api\/v1\/(?:send|app\/|sending-domain|workspaces\/active)/

describe('a viewer', () => {
  it('can read a workspace, and write to nothing in it', async () => {
    const contact = await addContact(teamId, { email: 'kept@example.com' })
    expect((await viewer.as.get(`/api/v1/contacts/${contact}`)).status).toBe(200)

    const writes = (route.routes as { method: string, path: string }[])
      .filter(item => !['GET', 'HEAD', 'OPTIONS'].includes(item.method) && item.path.startsWith('/api/v1/') && !NOT_A_WORKSPACE_WRITE.test(item.path))
    expect(writes.length).toBeGreaterThan(40)
    const allowed: string[] = []
    for (const { method, path } of writes) {
      const send = viewer.as[method.toLowerCase() as 'post' | 'patch' | 'put' | 'delete']
      const response = await send(path.replace(/\{\w+\}/g, String(contact)), {})
      if (response.status !== 403)
        allowed.push(`${method} ${path}: ${response.status}`)
    }
    expect(allowed).toEqual([])
    expect((await one('SELECT email FROM contacts WHERE id = ?', [contact])).email).toBe('kept@example.com')
  }, SETUP_TIMEOUT)

  it('does not hold back anybody who may write', async () => {
    await setAllowance(teamId, 'contacts', 10)
    const made = await member.as.post('/api/v1/contacts', { email: 'made@example.com', status: 'active' })
    expect(made.status).toBeLessThan(300)
    expect((await one('SELECT team_id FROM contacts WHERE email = ?', ['made@example.com'])).team_id).toBe(teamId)
  })
})

describe('the postal address', () => {
  const save = (who: Person, body: object) => who.as.patch('/api/v1/workspace/settings', { name: 'Sunday Paper', ...body })

  it('is set by an owner, and shown to everybody', async () => {
    expect((await save(member, { mailingAddress: '1 Main St, Reno' })).status).toBe(403)
    expect((await save(owner, { mailingAddress: 'Reno' })).status).toBe(422)
    expect((await save(owner, { mailingAddress: ' 1 Main St \n\n Reno, NV ' })).status).toBe(200)
    expect(await (await viewer.as.get('/api/v1/workspace/settings')).json()).toMatchObject({ data: { mailingAddress: '1 Main St\nReno, NV', canEdit: false } })
  })

  it('is needed before an email campaign can go', async () => {
    const bare = await makeTeam()
    const boss = await person(bare, 'owner')
    await verifyDomain(bare, 'bare.example')
    const campaign = await insert('campaigns', { team_id: bare, name: 'C', type: 'email', status: 'draft', subject: 'Hi', text: 'Hello', from_address: 'hi@bare.example', currency: 'USD', timezone: 'UTC' })
    expect((await boss.as.patch('/api/v1/workspace/settings', { name: 'Bare', mailingAddress: '' })).status).toBe(200)
    const refused = await boss.as.post(`/api/v1/campaigns/${campaign}/dispatch`, {})
    expect(refused.status).toBe(422)
    expect(await refused.json()).toMatchObject({ error: expect.stringContaining('postal address') })
  })

  it('goes where the template says, or in the footer, and carries no markup', () => {
    const plain = withUnsubscribe('<p>Hi</p>', 'Hi', 'https://x.example/u?a=1&b=2', 'A & <b>Co</b>\n$1 Lane')
    expect(plain.html).toContain('A &amp; &lt;b&gt;Co&lt;/b&gt;<br>$1 Lane')
    expect(plain.html).toContain('href="https://x.example/u?a=1&amp;b=2"')
    expect(plain.text).toBe('Hi\n\n--\nUnsubscribe: https://x.example/u?a=1&b=2\n\nA & <b>Co</b>\n$1 Lane')
    const placed = withUnsubscribe('<p>{{ mailing_address }} <a href="{{unsubscribe_url}}">x</a></p>', '{{mailing_address}} {{unsubscribe_url}}', 'https://x.example/u', '1 Lane $& Reno')
    expect(placed).toMatchObject({ html: '<p>1 Lane $&amp; Reno <a href="https://x.example/u">x</a></p>', text: '1 Lane $& Reno https://x.example/u' })
    expect(withUnsubscribe('a', 'a', 'u').text).toBe('a\n\n--\nUnsubscribe: u')
  })
})
