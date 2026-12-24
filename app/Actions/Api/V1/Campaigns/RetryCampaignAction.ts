import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { job } from '@stacksjs/queue'
import { response } from '@stacksjs/router'
import { moveCampaign, requeueFailed } from '../../../../Support/campaignDelivery'
import { auditCampaign, campaignCaller } from '../../../../Support/campaignRequest'

/** Send a finished campaign again to the people it failed to reach, and nobody else. */
export default new Action({
  name: 'Retry Campaign',
  description: 'Sends a finished campaign again to the recipients it could not reach',
  method: 'POST',
  async handle(request: RequestInstance) {
    const caller = await campaignCaller(request, 'Retrying a campaign')
    if (caller instanceof Response)
      return caller
    const { campaign, teamId } = caller
    if (!['sent', 'failed'].includes(campaign.status))
      return response.json({ error: `A campaign that is ${campaign.status} has nothing to retry` }, 409)
    const queued = await requeueFailed(teamId, campaign.id)
    if (queued === 0)
      return response.json({ error: 'None of the failed messages can be sent again' }, 409)
    if (!await moveCampaign(teamId, campaign.id, ['sent', 'failed'], 'sending'))
      return response.json({ error: 'The campaign was changed by somebody else. Reload and try again' }, 409)
    await job('DispatchCampaign', { campaignId: campaign.id, teamId }).onQueue('campaigns').dispatch()
    await auditCampaign(caller, 'campaign.retried', { queued })
    return response.json({ queued, campaignId: campaign.id, status: 'sending' }, 202)
  },
})
