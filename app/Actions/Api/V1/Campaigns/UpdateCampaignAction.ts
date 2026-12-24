import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import Audience from '../../../../Models/Audience'
import Campaign from '../../../../Models/Campaign'
import { findCampaign } from '../../../../Support/campaignDelivery'
import { readCampaignChanges, saveCampaignChanges } from '../../../../Support/campaignDraft'
import { sqlRun } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Change a campaign nobody has been sent yet. Its status is not among the changes: that is what the other actions are for. */
export default new Action({
  name: 'Update Campaign',
  description: 'Changes a draft, or a scheduled campaign that was paused',
  method: 'PATCH',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const id = pathId(request)
    if (!id || !await findCampaign(writer.teamId, id)) return response.json({ error: 'Campaign not found' }, 404)

    const read = readCampaignChanges(request)
    if (!read.ok) return response.json({ error: read.error }, 422)
    const { audienceId, segmentId } = JSON.parse(String(read.columns.segment_definition ?? '{}')) as { audienceId?: number, segmentId?: number }
    if (audienceId && !await Audience.where('id', audienceId).where('team_id', writer.teamId).first()) return response.json({ error: 'That audience is not in this workspace' }, 422)
    if (segmentId && !(await sqlRun('SELECT id FROM segments WHERE id = ? AND team_id = ?', [segmentId, writer.teamId]))[0]) return response.json({ error: 'That segment is not in this workspace' }, 422)

    if (!await saveCampaignChanges(writer.teamId, id, read.columns))
      return response.json({ error: 'A campaign can only be changed before it is sent. Pause it first if it is scheduled' }, 409)
    await writer.audit('campaign.updated', { type: 'Campaign', id }, { fields: Object.keys(read.columns) })
    return response.json({ data: await Campaign.where('id', id).where('team_id', writer.teamId).first() })
  },
})
