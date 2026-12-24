import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { log } from '@stacksjs/logging'
import { response } from '@stacksjs/router'
import { billingReady, changePlan, currentSubscription, owesPayment, planPriceKey, startCheckout } from '../../../../Support/billing'
import { canManageTeam } from '../../../../Support/teamAccess'
import { teamWriter } from '../../../../Support/teamWriter'

/**
 * Buy a plan, or move to another. The first time answers with Stripe's page
 * to pay on; after that the card is on file and the change is made at once.
 */
export default new Action({
  name: 'Choose Plan',
  description: 'Starts a plan on Stripe\'s checkout, or moves a paying workspace to another',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response)
      return writer
    if (!canManageTeam(writer.role))
      return response.json({ error: 'Changing the plan requires an admin or owner role' }, 403)
    const plan = request.get('plan')
    const priceKey = planPriceKey(plan)
    if (!priceKey)
      return response.json({ error: 'That plan cannot be bought here' }, 422)
    if (!billingReady())
      return response.json({ error: 'Payments are not set up on this server', code: 'NOT_CONFIGURED' }, 503)

    const current = await currentSubscription(writer.teamId)
    if (current?.plan === plan)
      return response.json({ error: 'This workspace is already on that plan' }, 409)
    if (await owesPayment(writer.teamId))
      return response.json({ error: 'The last payment failed. Update the card before changing the plan', code: 'PAYMENT_FAILED' }, 409)

    try {
      if (!current) {
        const user = await request.user()
        const url = await startCheckout({ teamId: writer.teamId, email: String(user?.email ?? ''), priceKey })
        await writer.audit('billing.checkout_started', { type: 'subscription', id: null }, { plan })
        return response.json({ data: { url } })
      }
      await changePlan(current, priceKey)
      await writer.audit('billing.plan_changed', { type: 'subscription', id: current.id }, { from: current.plan, to: plan })
      return response.json({ data: { plan } })
    }
    catch (error) {
      log.error(`[billing] team ${writer.teamId} could not choose ${String(plan)}: ${error instanceof Error ? error.message : String(error)}`)
      return response.json({ error: 'Stripe could not be reached or refused the change. Nothing was charged' }, 502)
    }
  },
})
