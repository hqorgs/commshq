import type { CommsHQSaasConfig } from '../../config/saas'
import type { MeterSqlRun } from './usagePeriods'
import { env } from '@stacksjs/env'
import { findPlan, isStripeConfigured, itemsForPlan, licensedItem, planKeyOf, planPrices, stripe, subscriptionEndsAt } from '@stacksjs/payments'
import saas from '../../config/saas'
import { publicUrl } from './publicUrl'
import { sqlRun } from './sqlRun'
import { ensureOpenMeters, meterAllowances } from './usagePeriods'

/**
 * Buying a plan, and what a plan then allows.
 *
 * The workspace is Stripe's customer, not the person who paid, so billing
 * stays with it when they leave. Nothing here believes the browser: a plan
 * takes effect when Stripe reports a subscription that names the workspace,
 * and it is read back from Stripe each time, so reports that arrive late or
 * out of order cannot undo a newer one.
 */

export type PlanKey = keyof CommsHQSaasConfig['limits']

/** Smallest first: where two subscriptions overlap, the larger plan counts. */
const PLANS: PlanKey[] = ['free', 'creator', 'business', 'enterprise']

/**
 * Statuses that keep a plan. A renewal that failed is retried by Stripe for
 * days, and a workspace is not stopped mid-campaign over an expired card:
 * Stripe ends the subscription when it gives up.
 */
const KEEPS_PLAN = ['active', 'trialing', 'past_due']

/** One Stripe account may serve several apps, which can each have a team 7. */
const STRIPE_APP = 'commshq'

export interface PlanOffer {
  key: PlanKey
  name: string
  /** Monthly price in cents, or null when it is agreed in person. */
  price: number | null
  limits: { seats: number | null, contacts: number | null, emailsPerMonth: number | null, publications: number | null, customDomains: number | null, aiGenerations: number | null, sms: boolean }
}

export function planOffers(): PlanOffer[] {
  return saas.plans.map((plan) => {
    const key = plan.key as PlanKey
    const { seats, contacts, emailsPerMonth, publications, customDomains, aiGenerations, sms } = saas.limits[key]
    return { key, name: plan.productName.replace('CommsHQ ', ''), price: plan.pricing[0]?.price ?? null, limits: { seats, contacts, emailsPerMonth, publications, customDomains, aiGenerations, sms } }
  })
}

/** The Stripe lookup key of a plan somebody can buy here, or null. */
export function planPriceKey(plan: unknown): string | null {
  const pricing = saas.plans.find(item => item.key === plan)?.pricing[0]
  return pricing && pricing.price > 0 ? pricing.key : null
}

export function stripeWebhookSecret(): string {
  return String(env.STRIPE_WEBHOOK_SECRET || '').trim()
}

/** Whether plans can be bought: a payment nobody would hear about must not be taken. */
export function billingReady(): boolean {
  return isStripeConfigured() && stripeWebhookSecret() !== ''
}

export interface WorkspaceSubscription {
  id: number
  providerId: string
  customerId: string | null
  plan: PlanKey
  status: string
}

/** The subscription a workspace's plan comes from, or null on the free plan. */
export async function currentSubscription(teamId: number, run: MeterSqlRun = sqlRun): Promise<WorkspaceSubscription | null> {
  const rows = await run(`SELECT id, provider_id, provider_customer_id, plan, provider_status FROM subscriptions WHERE team_id = ? AND provider_status IN (${KEEPS_PLAN.map(() => '?').join(', ')}) ORDER BY id DESC`, [teamId, ...KEEPS_PLAN])
  const best = rows.toSorted((left, right) => PLANS.indexOf(right.plan as PlanKey) - PLANS.indexOf(left.plan as PlanKey))[0]
  return best
    ? { id: Number(best.id), providerId: String(best.provider_id), customerId: best.provider_customer_id ? String(best.provider_customer_id) : null, plan: best.plan as PlanKey, status: String(best.provider_status) }
    : null
}

/** Whether a subscription is waiting for a payment: buying another beside it would charge twice when it recovers. */
export async function owesPayment(teamId: number): Promise<boolean> {
  return (await sqlRun('SELECT id FROM subscriptions WHERE team_id = ? AND provider_status IN (?, ?, ?) LIMIT 1', [teamId, 'past_due', 'unpaid', 'paused'])).length > 0
}

/** The Stripe customer a workspace has paid as, if it ever has. */
export async function workspaceCustomer(teamId: number): Promise<string | null> {
  const row = (await sqlRun('SELECT provider_customer_id FROM subscriptions WHERE team_id = ? AND provider_type = ? AND provider_customer_id IS NOT NULL ORDER BY id DESC LIMIT 1', [teamId, 'stripe']))[0]
  return row ? String(row.provider_customer_id) : null
}

/** Stripe's page for starting a plan. */
export async function startCheckout(input: { teamId: number, email: string, priceKey: string }): Promise<string> {
  const [{ licensed }, customer] = await Promise.all([planPrices(input.priceKey), workspaceCustomer(input.teamId)])
  const metadata = { app: STRIPE_APP, owner_type: 'team', owner_id: String(input.teamId) }
  const page = publicUrl('/dashboard/commshq/billing')
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    ...(customer ? { customer } : { customer_email: input.email }),
    line_items: [{ price: licensed.id, quantity: 1 }],
    success_url: `${page}?checkout=done`,
    cancel_url: page,
    metadata,
    subscription_data: { metadata },
  })
  if (!session.url)
    throw new Error(`[billing] Stripe answered checkout ${session.id} without a page to pay on`)
  return session.url
}

/** Move a running subscription to another plan now. Stripe puts the difference for the month on the next invoice. */
export async function changePlan(subscription: WorkspaceSubscription, priceKey: string): Promise<void> {
  const [prices, live] = await Promise.all([planPrices(priceKey), stripe.subscriptions.retrieve(subscription.providerId)])
  await stripe.subscriptions.update(subscription.providerId, {
    items: itemsForPlan(live.items.data, prices),
    proration_behavior: 'create_prorations',
    // Choosing a plan is choosing to stay.
    ...(live.cancel_at_period_end ? { cancel_at_period_end: false } : {}),
  })
  await syncSubscription(subscription.providerId)
}

/**
 * Write what Stripe holds for a subscription, and give its workspace what the
 * plan allows. Answers the workspace, or null when it is none of this app's.
 */
export async function syncSubscription(providerId: string): Promise<number | null> {
  const live = await stripe.subscriptions.retrieve(providerId)
  const before = (await sqlRun('SELECT team_id, plan, provider_status FROM subscriptions WHERE provider_id = ?', [providerId]))[0]
  const { app, owner_type: ownerType, owner_id: ownerId } = live.metadata ?? {}
  if (!before && (app !== STRIPE_APP || ownerType !== 'team'))
    return null
  const teamId = Number(before?.team_id ?? ownerId)
  if ((await sqlRun('SELECT id FROM teams WHERE id = ?', [teamId])).length === 0)
    return null

  const item = licensedItem(live)
  const bought = findPlan(item?.price.lookup_key)
  const plan = bought ? planKeyOf(bought) : before?.plan
  if (!plan)
    throw new Error(`[billing] ${providerId} is for price ${item?.price.id ?? 'none'}, which is no plan's in config/saas.ts`)

  const at = new Date().toISOString()
  const customer = typeof live.customer === 'string' ? live.customer : live.customer.id
  const ends = subscriptionEndsAt(live)
  await sqlRun(
    `INSERT INTO subscriptions (uuid, team_id, type, plan, provider_id, provider_status, unit_price, provider_type, provider_price_id, provider_customer_id, quantity, cancel_at_period_end, trial_ends_at, ends_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (provider_id) DO UPDATE SET plan = excluded.plan, provider_status = excluded.provider_status, unit_price = excluded.unit_price, provider_price_id = excluded.provider_price_id, provider_customer_id = excluded.provider_customer_id, quantity = excluded.quantity, cancel_at_period_end = excluded.cancel_at_period_end, trial_ends_at = excluded.trial_ends_at, ends_at = excluded.ends_at, updated_at = excluded.updated_at`,
    [crypto.randomUUID(), teamId, 'default', plan, providerId, live.status, Number(item?.price.unit_amount ?? 0), 'stripe', item?.price.id ?? null, customer, item?.quantity ?? 1, live.cancel_at_period_end, live.trial_end ? new Date(live.trial_end * 1000).toISOString() : null, ends?.toISOString() ?? null, at, at],
  )

  // A checkout nobody finished says nothing about what a workspace may do,
  // which may have been agreed with it by hand.
  if (KEEPS_PLAN.includes(live.status) || KEEPS_PLAN.includes(String(before?.provider_status)))
    await applyPlan(teamId, (await currentSubscription(teamId))?.plan ?? 'free')
  return teamId
}

/** Set this month's allowances to a plan's. Later months carry them on. */
export async function applyPlan(teamId: number, plan: PlanKey, run: MeterSqlRun = sqlRun): Promise<void> {
  await ensureOpenMeters(run, teamId)
  const at = new Date().toISOString()
  for (const [meter, allowed] of Object.entries(meterAllowances(saas.limits[plan])))
    await run('UPDATE usage_meters SET included_quantity = ?, updated_at = ? WHERE team_id = ? AND key = ? AND period_start <= ? AND period_end > ?', [allowed, at, teamId, meter, at, at])
}
