/** Buying a plan: who may, what Stripe is asked for, and what its reports change. Stripe itself is a stand-in. */
import type { Person } from '../support/people'
import { afterAll, beforeAll, beforeEach, describe, expect, it, spyOn } from 'bun:test'
import { createHmac } from 'node:crypto'
import { config } from '@stacksjs/config'
import { env } from '@stacksjs/env'
import { stripe } from '@stacksjs/payments'
import { refreshDatabase } from '@stacksjs/testing/database'
import action from '../../app/Actions/Webhooks/StripeBillingAction'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { makeTeam, one, setAllowance, SETUP_TIMEOUT } from '../support/workspace'

const SECRET = 'whsec_only_for_this_test'
const before = { key: config.services.stripe?.secretKey, webhook: env.STRIPE_WEBHOOK_SECRET }
let teamId: number
let owner: Person
let member: Person
let live: Record<string, any>
const asked: { checkout?: any, update?: any, portal?: any } = {}

beforeAll(async () => {
  config.services.stripe = { ...config.services.stripe, secretKey: 'sk_test_stand_in' } as typeof config.services.stripe
  ;(env as Record<string, unknown>).STRIPE_WEBHOOK_SECRET = SECRET
  spyOn(stripe.prices, 'list').mockImplementation((async ({ lookup_keys: keys }: { lookup_keys: string[] }) => ({ data: [{ id: `price_${keys[0]}`, lookup_key: keys[0], recurring: { usage_type: 'licensed' } }] })) as never)
  spyOn(stripe.checkout.sessions, 'create').mockImplementation((async (params: unknown) => {
    asked.checkout = params
    return { id: 'cs_1', url: 'https://checkout.stripe.test/cs_1' }
  }) as never)
  spyOn(stripe.billingPortal.configurations, 'list').mockImplementation((() => (async function* () {})()) as never)
  spyOn(stripe.billingPortal.sessions, 'create').mockImplementation((async (params: unknown) => {
    asked.portal = params
    return { url: 'https://billing.stripe.test/p' }
  }) as never)
  spyOn(stripe.subscriptions, 'retrieve').mockImplementation((async () => live) as never)
  spyOn(stripe.subscriptions, 'update').mockImplementation((async (_id: string, params: any) => {
    asked.update = params
    live = subscription({ plan: String(params.items[0].price).replace('price_commshq_', '').replace('_monthly', '') })
    return live
  }) as never)
  await refreshDatabase()
}, SETUP_TIMEOUT)

afterAll(() => {
  config.services.stripe = { ...config.services.stripe, secretKey: before.key } as typeof config.services.stripe
  ;(env as Record<string, unknown>).STRIPE_WEBHOOK_SECRET = before.webhook
})

beforeEach(async () => {
  teamId = await makeTeam()
  owner = await person(teamId, 'owner')
  member = await person(teamId, 'member')
  await setAllowance(teamId, 'emails', 10_000)
  for (const key of Object.keys(asked) as (keyof typeof asked)[])
    delete asked[key]
})

function subscription(over: { plan?: string, status?: string, metadata?: object, cancel?: boolean } = {}): Record<string, any> {
  const { plan = 'business', status = 'active' } = over
  return {
    id: `sub_${teamId}`,
    status,
    customer: `cus_${teamId}`,
    cancel_at_period_end: over.cancel ?? false,
    metadata: over.metadata ?? { app: 'commshq', owner_type: 'team', owner_id: String(teamId) },
    items: { data: [{ id: 'si_1', quantity: 1, current_period_end: 1798761600, price: { id: `price_${plan}`, lookup_key: `commshq_${plan}_monthly`, unit_amount: plan === 'business' ? 9900 : 2900, recurring: { usage_type: 'licensed' } } }] },
  }
}

/** Stripe reports the subscription as it now is, signed the way Stripe signs. */
async function report(type = 'customer.subscription.updated', secret = SECRET): Promise<number> {
  const body = JSON.stringify({ id: `evt_${crypto.randomUUID()}`, object: 'event', type, data: { object: { id: live.id } } })
  const at = Math.floor(Date.now() / 1000)
  const signature = `t=${at},v1=${createHmac('sha256', secret).update(`${at}.${body}`).digest('hex')}`
  const response = await action.handle(new Request('https://commshq.org/api/webhooks/stripe', { method: 'POST', body, headers: { 'stripe-signature': signature } }) as never) as Response
  return response.status
}

const allowance = async (key: string): Promise<unknown> => (await one('SELECT included_quantity FROM usage_meters WHERE team_id = ? AND key = ? ORDER BY period_start DESC LIMIT 1', [teamId, key])).included_quantity
const choose = (who: Person, plan: string) => who.as.post('/api/v1/billing/plan', { plan })

describe('buying a plan', () => {
  it('sends an owner to Stripe for this workspace, at the price in the configuration', async () => {
    const response = await choose(owner, 'creator')
    expect(response.status).toBe(200)
    expect((await response.json() as any).data.url).toBe('https://checkout.stripe.test/cs_1')
    expect(asked.checkout.line_items).toEqual([{ price: 'price_commshq_creator_monthly', quantity: 1 }])
    expect(asked.checkout.subscription_data.metadata).toEqual({ app: 'commshq', owner_type: 'team', owner_id: String(teamId) })
    // Coming back from the checkout page is not a payment.
    expect(await allowance('emails')).toBe(10_000)
  })

  it('is for owners and admins, and for plans with a price', async () => {
    expect((await choose(member, 'creator')).status).toBe(403)
    expect((await choose(owner, 'enterprise')).status).toBe(422)
    expect((await choose(owner, 'free')).status).toBe(422)
    expect(asked.checkout).toBeUndefined()
  })

  it('gives what the plan allows once Stripe reports it, and only once', async () => {
    live = subscription()
    expect(await report('customer.subscription.created')).toBe(200)
    expect(await report()).toBe(200)
    expect(await sqlRun('SELECT plan, provider_status, unit_price FROM subscriptions WHERE team_id = ?', [teamId])).toEqual([{ plan: 'business', provider_status: 'active', unit_price: 9900 }])
    expect([await allowance('emails'), await allowance('contacts'), await allowance('sms_segments')]).toEqual([250_000, 25_000, null])
    const shown = await (await member.as.get('/api/v1/billing')).json() as any
    expect(shown.data).toMatchObject({ plan: 'business', canBuy: true, canManage: false, hasBillingAccount: true })
    expect(JSON.stringify(shown)).not.toContain('cus_')
  })
})

describe('a paying workspace', () => {
  beforeEach(async () => {
    live = subscription({ plan: 'creator', cancel: true })
    await report()
  })

  it('changes plan on the subscription it has', async () => {
    expect((await choose(owner, 'creator')).status).toBe(409)
    expect((await choose(owner, 'business')).status).toBe(200)
    expect(asked.checkout).toBeUndefined()
    expect(asked.update).toMatchObject({ items: [{ id: 'si_1', price: 'price_commshq_business_monthly' }], cancel_at_period_end: false })
    expect(await allowance('emails')).toBe(250_000)
  })

  it('keeps its plan while a payment is retried, and is on the free one when Stripe gives up', async () => {
    live = subscription({ plan: 'creator', status: 'past_due' })
    await report('invoice.payment_failed')
    live = subscription({ plan: 'creator', status: 'past_due' })
    await report()
    expect(await allowance('emails')).toBe(50_000)
    expect((await choose(owner, 'business')).status).toBe(409)
    live = subscription({ plan: 'creator', status: 'canceled' })
    await report('customer.subscription.deleted')
    expect(await allowance('emails')).toBe(10_000)
    expect((await (await owner.as.get('/api/v1/billing')).json() as any).data.plan).toBeNull()
  })

  it('opens its own billing page, for an owner', async () => {
    expect((await member.as.post('/api/v1/billing/portal', {})).status).toBe(403)
    expect((await owner.as.post('/api/v1/billing/portal', {})).status).toBe(200)
    expect(asked.portal.customer).toBe(`cus_${teamId}`)
  })
})

describe('reports from Stripe', () => {
  it('are refused unless Stripe signed them', async () => {
    live = subscription()
    expect(await report('customer.subscription.created', 'whsec_somebody_else')).toBe(400)
    expect(await sqlRun('SELECT id FROM subscriptions WHERE team_id = ?', [teamId])).toEqual([])
  })

  it('about another app on the same account, or an unfinished checkout, change nothing', async () => {
    await setAllowance(teamId, 'emails', 77_000)
    live = subscription({ metadata: { app: 'other', owner_type: 'team', owner_id: String(teamId) } })
    expect(await report()).toBe(200)
    expect(await sqlRun('SELECT id FROM subscriptions WHERE team_id = ?', [teamId])).toEqual([])
    live = subscription({ status: 'incomplete' })
    await report()
    expect(await allowance('emails')).toBe(77_000)
  })

  it('cannot open a billing page for a workspace that never paid', async () => {
    expect((await owner.as.post('/api/v1/billing/portal', {})).status).toBe(404)
  })
})
