import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { billingReady, currentSubscription, planOffers, workspaceCustomer } from '../../../../Support/billing'
import { canManageTeam } from '../../../../Support/teamAccess'

export default new Action({
  name: 'Show Billing',
  description: 'The plans on offer, the one a workspace is on, and what the caller may do about it',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    if (!membership?.teamId)
      return response.json({ error: 'Active team required' }, 403)
    const [subscription, customer] = await Promise.all([currentSubscription(membership.teamId), workspaceCustomer(membership.teamId)])
    const ready = billingReady()
    return response.json({
      data: {
        plan: subscription?.plan ?? null,
        offers: planOffers(),
        canBuy: ready,
        canManage: canManageTeam(membership.role),
        hasBillingAccount: ready && customer !== null,
      },
    })
  },
})
