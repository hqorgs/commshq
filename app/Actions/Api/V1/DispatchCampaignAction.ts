import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { job } from '@stacksjs/queue'
import { response } from '@stacksjs/router'
import { countAudience, moveCampaign } from '../../../Support/campaignDelivery'
import { sendProblem } from '../../../Support/campaignMessage'
import { auditCampaign, campaignCaller } from '../../../Support/campaignRequest'
import { quotaReason, remainingAllowance } from '../../../Support/emailDelivery'

const DISPATCHABLE = ['draft', 'scheduled', 'paused']

/**
 * Send a campaign, now or at the time it is scheduled for, and go on with one
 * that is paused.
 *
 * A scheduled campaign is only marked: `DispatchDueCampaigns` starts it when
 * its time comes, and its audience is read then, so somebody who joins in the
 * meantime is included and somebody who leaves is not.
 */
export default new Action({
  name: 'Dispatch Campaign',
  description: 'Starts, schedules or resumes a campaign',
  method: 'POST',
  async handle(request: RequestInstance) {
    const caller = await campaignCaller(request, 'Sending a campaign')
    if (caller instanceof Response)
      return caller
    const { campaign, teamId } = caller
    if (!DISPATCHABLE.includes(campaign.status))
      return response.json({ error: `Campaign cannot dispatch from ${campaign.status}` }, 409)

    const problem = await sendProblem(campaign)
    if (problem)
      return response.json({ error: problem }, 422)

    const waits = !!campaign.scheduledAt && campaign.scheduledAt.getTime() > Date.now()
    if (!waits && await remainingAllowance(teamId, campaign.channel) === 0)
      return response.json({ error: quotaReason(campaign.channel) }, 402)

    const queued = await countAudience(campaign)
    if (queued === 0 && !waits && !campaign.snapshotAt)
      return response.json({ error: `Nobody in this audience has ${campaign.channel === 'sms' ? 'a phone number' : 'an email address'}` }, 422)

    const status = waits ? 'scheduled' : 'sending'
    if (!await moveCampaign(teamId, campaign.id, [campaign.status], status))
      return response.json({ error: 'The campaign was changed by somebody else. Reload and try again' }, 409)
    if (!waits)
      await job('DispatchCampaign', { campaignId: campaign.id, teamId }).onQueue('campaigns').dispatch()

    await auditCampaign(caller, campaign.status === 'paused' ? 'campaign.resumed' : waits ? 'campaign.scheduled' : 'campaign.sent', { queued, channel: campaign.channel })
    return response.json({ queued, campaignId: campaign.id, status }, 202)
  },
})
