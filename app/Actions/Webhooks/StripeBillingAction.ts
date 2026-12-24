import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { constructEvent, SUBSCRIPTION_SYNC_EVENTS, subscriptionIdOfEvent } from '@stacksjs/payments'
import { response } from '@stacksjs/router'
import { billingReady, stripeWebhookSecret, syncSubscription } from '../../Support/billing'

/**
 * What Stripe reports about the plans workspaces buy.
 *
 * An event only says which subscription to read again, so the same one twice
 * does nothing twice. A failure is answered as one, and Stripe sends it again.
 */
export default new Action({
  name: 'Stripe Billing Webhook',
  description: 'Keeps each workspace\'s plan in step with its Stripe subscription',
  method: 'POST',

  async handle(request: RequestInstance) {
    if (!billingReady())
      return response.json({ error: 'Payments are not set up on this server' }, 503)
    const source = request as unknown as Request
    const raw = await (source.bodyUsed ? source.clone() : source).text()
    const event = await constructEvent(raw, request.headers.get('stripe-signature') ?? '', stripeWebhookSecret()).catch(() => null)
    if (!event)
      return response.json({ error: 'Invalid webhook signature' }, 400)

    const subscription = SUBSCRIPTION_SYNC_EVENTS.includes(event.type) ? subscriptionIdOfEvent(event) : null
    if (subscription)
      await syncSubscription(subscription)
    return response.json({ received: true })
  },
})
