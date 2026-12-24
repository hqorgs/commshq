import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { findCampaign } from '../../../../Support/campaignDelivery'
import { deleteUnsentCampaign } from '../../../../Support/campaignDraft'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Delete a campaign that never went out. */
export default new Action({
  name: 'Delete Campaign',
  description: 'Deletes a campaign nobody has been sent',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const id = pathId(request)
    const campaign = id ? await findCampaign(writer.teamId, id) : null
    if (!campaign) return response.json({ error: 'Campaign not found' }, 404)
    if (!await deleteUnsentCampaign(writer.teamId, campaign.id))
      return response.json({ error: 'This campaign has been sent or is about to be, so it stays as the record of what people received' }, 409)
    await writer.audit('campaign.deleted', { type: 'Campaign', id: campaign.id }, { status: campaign.status })
    return response.json({ deleted: true, campaignId: campaign.id })
  },
})
