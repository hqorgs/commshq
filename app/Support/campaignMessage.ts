import type { CampaignRecord } from './campaignDelivery'
import type { MarketingSender } from './marketingMail'
import { withUnsubscribe } from '../Mail/unsubscribe'
import { messageHtml } from './automationGraph'
import { marketingSender, NEEDS_MAILING_ADDRESS } from './marketingMail'
import { segmentDefinitions } from './segments'

/**
 * What a campaign says, as its reader gets it. The sender, the preview and a
 * test all build it here, so what somebody approves is what goes out.
 */
export function campaignEmail(campaign: Pick<CampaignRecord, 'text' | 'template'>, unsubscribeUrl: string, mailingAddress: string | null): { html: string, text: string, headers: Record<string, string> } {
  return withUnsubscribe(campaign.template || messageHtml(campaign.text), campaign.text, unsubscribeUrl, mailingAddress)
}

export type SenderCheck = { ok: true, sender: MarketingSender & { mailingAddress: string } } | { ok: false, error: string }

/** Whether an email campaign can go out as it is, and who it goes out as. */
export async function campaignSender(campaign: Pick<CampaignRecord, 'teamId' | 'subject' | 'fromAddress'>): Promise<SenderCheck> {
  if (!campaign.subject.trim())
    return { ok: false, error: 'This campaign has no subject line' }
  if (!campaign.fromAddress)
    return { ok: false, error: 'Choose who this campaign is from. Add a sender at a verified domain on the Sending page first' }
  const sender = await marketingSender(campaign.teamId, campaign.fromAddress)
  if (!sender)
    return { ok: false, error: `The domain of ${campaign.fromAddress} is not verified, so nothing can be sent from it. Verify it on the Sending page` }
  if (!sender.mailingAddress)
    return { ok: false, error: NEEDS_MAILING_ADDRESS }
  return { ok: true, sender: { ...sender, mailingAddress: sender.mailingAddress } }
}

/** Why a campaign cannot go out as it is, or null. Said before anything is queued, while there is somebody to tell. */
export async function sendProblem(campaign: CampaignRecord): Promise<string | null> {
  if (!campaign.text.trim() && !campaign.template.trim())
    return 'This campaign has no message'
  if (campaign.segmentId && !(await segmentDefinitions(campaign.teamId, [campaign.segmentId])).get(campaign.segmentId)?.rules.length)
    return 'The segment this campaign is for has no rules, or was deleted. Choose who it goes to'
  if (campaign.channel === 'sms')
    return null
  const check = await campaignSender(campaign)
  return check.ok ? null : check.error
}
