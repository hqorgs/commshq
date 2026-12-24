import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { log } from '@stacksjs/logging'
import { manageBillingPortal } from '@stacksjs/payments'
import { response } from '@stacksjs/router'
import { billingReady, workspaceCustomer } from '../../../../Support/billing'
import { publicUrl } from '../../../../Support/publicUrl'
import { canManageTeam } from '../../../../Support/teamAccess'
import { teamWriter } from '../../../../Support/teamWriter'

export default new Action({
  name: 'Open Billing Portal',
  description: 'Answers Stripe\'s page for a workspace\'s card, invoices and cancellation',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response)
      return writer
    if (!canManageTeam(writer.role))
      return response.json({ error: 'Managing billing requires an admin or owner role' }, 403)
    if (!billingReady())
      return response.json({ error: 'Payments are not set up on this server', code: 'NOT_CONFIGURED' }, 503)
    const customer = await workspaceCustomer(writer.teamId)
    if (!customer)
      return response.json({ error: 'This workspace has never had a paid plan' }, 404)

    try {
      const { url } = await manageBillingPortal.createSession(customer, { returnUrl: publicUrl('/dashboard/commshq/billing') })
      return response.json({ data: { url } })
    }
    catch (error) {
      log.error(`[billing] team ${writer.teamId} could not open the portal: ${error instanceof Error ? error.message : String(error)}`)
      return response.json({ error: 'Stripe could not be reached' }, 502)
    }
  },
})
