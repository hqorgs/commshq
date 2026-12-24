import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { findCampaign } from '../../../../Support/campaignDelivery'
import { campaignEmail, campaignSender } from '../../../../Support/campaignMessage'
import { quotaReason, releaseDelivery, reserveDelivery } from '../../../../Support/emailDelivery'
import { sendMarketingMail } from '../../../../Support/marketingMail'
import { publicUrl } from '../../../../Support/publicUrl'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/**
 * Email a campaign to the person asking, and to nobody else, so it can be read
 * in a real inbox first. Its recipient is not in the request: a test that
 * could go to any address would be a way around consent.
 */
export default new Action({
  name: 'Test Campaign',
  description: 'Emails a campaign to the signed-in person',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const id = pathId(request)
    const campaign = id ? await findCampaign(writer.teamId, id) : null
    if (!campaign) return response.json({ error: 'Campaign not found' }, 404)
    if (campaign.channel !== 'email') return response.json({ error: 'Only an email can be tested. A text shows in full in the preview' }, 422)
    if (!campaign.text.trim() && !campaign.template.trim()) return response.json({ error: 'This campaign has no message' }, 422)

    const user = await request.user()
    const to = String(user?.email ?? '').trim()
    if (!to) return response.json({ error: 'Your account has no email address to send a test to' }, 422)
    const check = await campaignSender(campaign)
    if (!check.ok) return response.json({ error: check.error }, 422)

    if (!await reserveDelivery(writer.teamId, 'email', 1)) return response.json({ error: quotaReason('email') }, 402)
    // Without the List-Unsubscribe headers: there is nobody here to unsubscribe.
    const body = campaignEmail(campaign, publicUrl('/unsubscribe/example'), check.sender.mailingAddress)
    const result = await sendMarketingMail({
      sendId: crypto.randomUUID(),
      from: { name: campaign.fromName || campaign.fromAddress, address: campaign.fromAddress },
      to,
      replyTo: campaign.replyTo,
      subject: `[Test] ${campaign.subject}`,
      html: body.html,
      text: body.text,
      headers: {},
      signing: check.sender.signing,
    })
    if (!result.ok) {
      await releaseDelivery(writer.teamId, 'email', 1)
      return response.json({ error: 'The test could not be sent. Try again in a minute' }, 502)
    }
    await writer.audit('campaign.tested', { type: 'Campaign', id: campaign.id })
    return response.json({ sentTo: to })
  },
})
