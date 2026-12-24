/** Adding, listing, checking and removing a sending domain in the dashboard, over HTTP and in the database. */
import type { Person } from '../support/people'
import { beforeAll, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { checkDomain } from '../../app/Hq/apps'
import { recordsForApi } from '../../app/Hq/sendingDomain'
import { sqlAppStore } from '../../app/Hq/service'
import { person } from '../support/people'
import { insert, makeTeam, one, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let owner: Person
let rival: Person

beforeAll(async () => {
  await refreshDatabase()
  teamId = await makeTeam()
  owner = await person(teamId, 'owner')
  rival = await person(await makeTeam(), 'owner')
}, SETUP_TIMEOUT)

const add = async (who: Person, domain: string, more: object = {}) => who.as.post('/api/v1/sender-domains', { domain, ...more })
/** DNS that holds these records, and no others. */
const dns = (records: { name: string, content: string }[]) => async (host: string) => ({ answer: records.filter(record => record.name === host).map(record => [record.content]), failed: false })

describe('a domain added in the dashboard', () => {
  it('is pending whatever is asked for, and has a key to sign with', async () => {
    const response = await add(owner, 'Shop.Example', { status: 'verified', verified_at: '2026-01-01' })
    expect(response.status).toBe(201)
    const { data } = await response.json() as any
    expect(data).toMatchObject({ domain: 'shop.example', status: 'pending' })
    expect(recordsForApi(data.dns_records).map(record => record.purpose)).toEqual(['ownership', 'dkim', 'dmarc'])
    expect(await sqlAppStore.domainPrivateKey(data.id)).toContain('PRIVATE KEY')
    expect(JSON.stringify(data)).not.toContain('PRIVATE KEY')
    expect((await add(owner, 'shop.example')).status).toBe(409)
    // Somebody else typing it first or second does not matter.
    expect((await add(rival, 'shop.example')).status).toBe(201)
  })

  it('verifies its senders with it, and says when its key is found later', async () => {
    const { data } = await (await add(owner, 'news.example')).json() as any
    const sender = await insert('sender_identities', { team_id: teamId, channel: 'email', name: 'News', address: 'Hi@news.example', status: 'pending' })
    const lookalike = await insert('sender_identities', { team_id: teamId, channel: 'email', name: 'Not', address: 'hi@fakenews.example', status: 'pending' })
    const records = recordsForApi(data.dns_records)
    const row = (await sqlAppStore.findDomainById(data.id))!

    expect(await checkDomain(row, { store: sqlAppStore, lookupTxt: dns(records.slice(0, 1)) })).toMatchObject({ ok: true, row: { status: 'verified', dkimVerifiedAt: null } })
    expect(await one('SELECT status, sender_domain_id FROM sender_identities WHERE id = ?', [sender])).toEqual({ status: 'verified', sender_domain_id: data.id })
    expect((await one('SELECT status FROM sender_identities WHERE id = ?', [lookalike])).status).toBe('pending')

    await checkDomain(row, { store: sqlAppStore, lookupTxt: dns(records) })
    const listed = (await (await owner.as.get('/api/v1/sender-domains')).json() as any).data.find((item: any) => item.id === data.id)
    expect(listed).toMatchObject({ status: 'verified', dkim_verified_at: expect.any(String) })
  })

  it('can be removed with its key, and its senders and apps let go of it', async () => {
    const { data } = await (await add(owner, 'gone.example')).json() as any
    const sender = await insert('sender_identities', { team_id: teamId, channel: 'email', name: 'Gone', address: 'hi@gone.example', status: 'verified', sender_domain_id: data.id })
    const app = await insert('connected_apps', { team_id: teamId, name: 'App', name_key: 'app', sender_domain_id: data.id })
    expect((await rival.as.delete(`/api/v1/sender-domains/${data.id}`)).status).toBe(404)
    expect((await owner.as.delete(`/api/v1/sender-domains/${data.id}`)).status).toBe(200)
    expect(await sqlAppStore.findDomainById(data.id)).toBeNull()
    expect(Number((await one('SELECT COUNT(*) AS n FROM sender_domain_keys WHERE sender_domain_id = ?', [data.id])).n)).toBe(0)
    expect(await one('SELECT status, sender_domain_id FROM sender_identities WHERE id = ?', [sender])).toEqual({ status: 'pending', sender_domain_id: null })
    expect((await one('SELECT sender_domain_id FROM connected_apps WHERE id = ?', [app])).sender_domain_id).toBeNull()
  })
})

describe('a sender', () => {
  it('is removed only by somebody who could have added it', async () => {
    const sender = await insert('sender_identities', { team_id: teamId, channel: 'email', name: 'Shop', address: 'hi@removed.example', status: 'pending' })
    const member = await person(teamId, 'member')
    expect((await member.as.delete(`/api/v1/sender-identities/${sender}`)).status).toBe(403)
    expect((await rival.as.delete(`/api/v1/sender-identities/${sender}`)).status).toBe(404)
    expect((await one('SELECT address FROM sender_identities WHERE id = ?', [sender])).address).toBe('hi@removed.example')

    expect((await owner.as.delete(`/api/v1/sender-identities/${sender}`)).status).toBe(200)
    expect(Number((await one('SELECT COUNT(*) AS n FROM sender_identities WHERE id = ?', [sender])).n)).toBe(0)
    expect((await one('SELECT metadata FROM audit_events WHERE action = ? AND team_id = ?', ['sender_identity.deleted', teamId])).metadata).toContain('hi@removed.example')
  })
})
