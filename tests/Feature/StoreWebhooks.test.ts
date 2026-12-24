/** A store's webhooks from the signed request to the order, the credit and the cart, and what happens when one gets lost on the way. */
import { createHmac } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { http } from '@stacksjs/testing/feature'
import ProcessWebhookEvent from '../../app/Jobs/ProcessWebhookEvent'
import WebhookEndpoint from '../../app/Models/WebhookEndpoint'
import { buryDeadWebhookEvents, claimWebhookEvent, strandedWebhookEvents } from '../../app/Support/webhookQueue'
import { sqlRun } from '../../app/Support/sqlRun'
import { loadRoutes } from '../support/people'
import { addContact, insert, makeTeam, now, one, SETUP_TIMEOUT } from '../support/workspace'

const SECRET = 'a-shared-secret'
interface Store { teamId: number, endpoint: string, endpointId: number, connection: number }
let store: Store

async function makeStore(provider = 'shopify'): Promise<Store> {
  const teamId = await makeTeam()
  const endpoint = await WebhookEndpoint.forceCreate({ team_id: teamId, name: 'Shop', provider, direction: 'inbound', encryptedSecret: SECRET, events: '[]', status: 'active' }) as any
  const connection = await insert('commerce_connections', { team_id: teamId, provider, name: 'Shop', status: 'active' })
  return { teamId, endpoint: String(endpoint.uuid), endpointId: Number(endpoint.id), connection }
}

async function deliver(to: Store, topic: string, id: string, body: object, secret = SECRET) {
  const raw = JSON.stringify(body)
  return http.post(`/api/webhooks/shopify/${to.endpoint}`, {
    headers: { 'content-type': 'application/json', 'x-shopify-topic': topic, 'x-shopify-webhook-id': id, 'x-shopify-hmac-sha256': createHmac('sha256', secret).update(raw).digest('base64') },
    body,
  })
}

const stored = (id: string, to = store) => one('SELECT id, status, attempts, error FROM webhook_events WHERE webhook_endpoint_id = ? AND provider_event_id = ?', [to.endpointId, id])
const work = async (id: string): Promise<any> => (ProcessWebhookEvent as any).handle({ eventId: Number((await stored(id)).id), teamId: store.teamId })
/** Put an event back as it was before it was worked on, or as a dead worker would leave it. */
const leave = (id: string, status: string, minutesAgo: number, attempts = 0) => sqlRun('UPDATE webhook_events SET status = ?, attempts = ?, updated_at = ? WHERE webhook_endpoint_id = ? AND provider_event_id = ?', [status, attempts, now(-minutesAgo * 60_000), store.endpointId, id])
const count = async (sql: string, params: unknown[]) => Number((await one(`SELECT COUNT(*) AS n FROM ${sql}`, params)).n)

beforeAll(async () => {
  await refreshDatabase()
  await loadRoutes()
}, SETUP_TIMEOUT)
beforeEach(async () => {
  store = await makeStore()
})

describe('an order from a store', () => {
  it('is recorded once and credited to the email its buyer was sent', async () => {
    const contact = await addContact(store.teamId, { email: 'buyer@example.com' })
    const campaign = await insert('campaigns', { team_id: store.teamId, name: 'Sale', type: 'email', status: 'completed' })
    await insert('campaign_sends', { team_id: store.teamId, campaign_id: campaign, channel: 'email', recipient: 'buyer@example.com', status: 'sent', sent_at: now(-3_600_000), idempotency_key: crypto.randomUUID() })
    const order = { id: 1, email: 'Buyer@Example.com', total_price: '19.99', currency: 'usd', created_at: now() }

    expect((await deliver(store, 'orders/create', 'evt-1', order)).status).toBe(202)
    await work('evt-1')
    expect(await stored('evt-1')).toMatchObject({ status: 'processed', attempts: 1 })
    expect(await one('SELECT type, amount, currency, contact_id FROM commerce_events WHERE team_id = ?', [store.teamId])).toEqual({ type: 'order_created', amount: 1999, currency: 'USD', contact_id: contact })
    expect(await one('SELECT campaign_id, revenue FROM attribution_events WHERE team_id = ?', [store.teamId])).toEqual({ campaign_id: campaign, revenue: 1999 })

    expect(await (await deliver(store, 'orders/create', 'evt-1', order)).json()).toMatchObject({ accepted: true, duplicate: true })
    expect(await work('evt-1')).toEqual({ skipped: true })
    expect(await count('commerce_events WHERE team_id = ?', [store.teamId])).toBe(1)
  })

  it('is refunded for what went back', async () => {
    await deliver(store, 'refunds/create', 'ref-1', { id: 9, order_id: 1, created_at: now(), transactions: [{ kind: 'refund', status: 'success', amount: '5.00', currency: 'EUR' }] })
    await work('ref-1')
    expect(await one('SELECT type, amount, currency FROM commerce_events WHERE team_id = ?', [store.teamId])).toEqual({ type: 'order_refunded', amount: 500, currency: 'EUR' })
  })

  it('is refused with the wrong signature, and is not another store\'s event with the same id', async () => {
    expect((await deliver(store, 'orders/create', 'same', { id: 1 }, 'wrong')).status).toBe(401)
    const other = await makeStore()
    await deliver(other, 'orders/create', 'same', { id: 1, total_price: '1.00' })
    expect(await (await deliver(store, 'orders/create', 'same', { id: 1, total_price: '2.00' })).json()).toMatchObject({ duplicate: false })
    expect(await stored('same')).toBeDefined()
    expect(await stored('same', other)).toBeDefined()
  })
})

describe('an event that got lost', () => {
  const mine = async () => (await strandedWebhookEvents()).filter(event => event.teamId === store.teamId).length

  it('is found when it was never picked up, its worker died, or the queue gave up', async () => {
    await deliver(store, 'orders/create', 'lost', { id: 1, total_price: '3.00' })
    for (const [status, soon, late] of [['received', 1, 6], ['processing', 5, 11], ['failed', 10, 21]] as const) {
      await leave('lost', status, soon)
      expect(await mine()).toBe(0)
      await leave('lost', status, late)
      expect(await mine()).toBe(1)
    }
    await leave('lost', 'processed', 600)
    expect(await mine()).toBe(0)
  })

  it('is worked on by one worker at a time, five times at most', async () => {
    await deliver(store, 'orders/create', 'claim', { id: 1 })
    await leave('claim', 'received', 0)
    const id = Number((await stored('claim')).id)
    expect(await claimWebhookEvent(id, store.teamId)).toBe(1)
    expect(await claimWebhookEvent(id, store.teamId)).toBeNull()
    await leave('claim', 'processing', 11, 1)
    expect(await claimWebhookEvent(id, store.teamId)).toBe(2)
    expect(await claimWebhookEvent(id, store.teamId + 1)).toBeNull()

    await leave('claim', 'processing', 11, 5)
    expect(await claimWebhookEvent(id, store.teamId)).toBeNull()
    await buryDeadWebhookEvents()
    expect((await stored('claim')).status).toBe('dead_lettered')
  })

  it('says why it failed, and stops after the last try', async () => {
    await deliver(store, 'orders/create', 'broken', { id: 1, total_price: '3.00' })
    await sqlRun('DELETE FROM commerce_events WHERE team_id = ?', [store.teamId])
    await sqlRun('UPDATE commerce_connections SET status = ? WHERE id = ?', ['disabled', store.connection])
    await leave('broken', 'received', 0)
    await expect(work('broken')).rejects.toThrow('No active shopify connection')
    expect(await stored('broken')).toMatchObject({ status: 'failed', attempts: 1, error: expect.stringContaining('No active shopify connection') })
    await leave('broken', 'failed', 0, 4)
    await expect(work('broken')).rejects.toThrow()
    expect((await stored('broken')).status).toBe('dead_lettered')
  })
})
