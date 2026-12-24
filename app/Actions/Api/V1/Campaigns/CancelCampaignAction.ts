import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { iso, moveCampaign } from '../../../../Support/campaignDelivery'
import { auditCampaign, campaignCaller } from '../../../../Support/campaignRequest'
import { sqlRun } from '../../../../Support/sqlRun'

/** Call a campaign off for good. Everybody it had not reached is marked so. */
export default new Action({
  name: 'Cancel Campaign',
  description: 'Calls off a campaign that has not finished',
  method: 'POST',
  async handle(request: RequestInstance) {
    const caller = await campaignCaller(request, 'Cancelling a campaign')
    if (caller instanceof Response)
      return caller
    const { campaign, teamId } = caller
    if (!await moveCampaign(teamId, campaign.id, ['draft', 'scheduled', 'sending', 'paused'], 'cancelled'))
      return response.json({ error: `A campaign that is ${campaign.status} cannot be cancelled` }, 409)
    const stopped = await sqlRun('UPDATE campaign_recipients SET status = ?, updated_at = ? WHERE campaign_id = ? AND team_id = ? AND status = ? RETURNING id', ['cancelled', iso(), campaign.id, teamId, 'queued'])
    await auditCampaign(caller, 'campaign.cancelled', { notSent: stopped.length })
    return response.json({ campaignId: campaign.id, status: 'cancelled', notSent: stopped.length })
  },
})
