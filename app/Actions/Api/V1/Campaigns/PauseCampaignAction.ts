import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { moveCampaign } from '../../../../Support/campaignDelivery'
import { auditCampaign, campaignCaller } from '../../../../Support/campaignRequest'

/** Hold a campaign. The sender looks before every message, so at most the one in hand still goes. */
export default new Action({
  name: 'Pause Campaign',
  description: 'Holds a scheduled or sending campaign',
  method: 'POST',
  async handle(request: RequestInstance) {
    const caller = await campaignCaller(request, 'Pausing a campaign')
    if (caller instanceof Response)
      return caller
    if (!await moveCampaign(caller.teamId, caller.campaign.id, ['scheduled', 'sending'], 'paused', { reason: 'Paused by hand' }))
      return response.json({ error: `A campaign that is ${caller.campaign.status} cannot be paused` }, 409)
    await auditCampaign(caller, 'campaign.paused')
    return response.json({ campaignId: caller.campaign.id, status: 'paused' })
  },
})
