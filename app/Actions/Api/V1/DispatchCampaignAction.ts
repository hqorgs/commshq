import type { RequestInstance } from '@stacksjs/types'
import type { CampaignRecord } from '../../../Support/campaignDelivery'
import { Action } from '@stacksjs/actions'
import { job } from '@stacksjs/queue'
import { response } from '@stacksjs/router'
import { countAudience, moveCampaign } from '../../../Support/campaignDelivery'
import { auditCampaign, campaignCaller } from '../../../Support/campaignRequest'
import { quotaReason, remainingAllowance } from '../../../Support/emailDelivery'
import { marketingSender, NEEDS_MAILING_ADDRESS } from '../../../Support/marketingMail'

const DISPATCHABLE = ['draft', 'scheduled', 'paused']

/** Why a campaign cannot go out as it is, or null. Said before anything is queued, while there is somebody to tell. */
async function sendProblem(campaign: CampaignRecord): Promise<string | null> {
  if (!campaign.text.trim() && !campaign.template.trim())
    return 'This campaign has no message'
  if (campaign.channel === 'sms')
    return null
  if (!campaign.subject.trim())
    return 'This campaign has no subject line'
  if (!campaign.fromAddress)
    return 'Choose who this campaign is from. Add a sender at a verified domain on the Sending page first'
  const sender = await marketingSender(campaign.teamId, campaign.fromAddress)
  if (!sender)
    return `The domain of ${campaign.fromAddress} is not verified, so nothing can be sent from it. Verify it on the Sending page`
  if (!sender.mailingAddress)
    return NEEDS_MAILING_ADDRESS
  return null
}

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
