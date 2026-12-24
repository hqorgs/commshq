import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { waitingCampaign } from '../../../../Support/campaignDraft'
import { sqlRun, sqlTransaction } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Delete a segment. The people who were in it are contacts like before. */
export default new Action({
  name: 'Delete Segment',
  description: 'Removes a segment and its rules, leaving its contacts in the workspace',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    const id = pathId(request)
    const segment = id ? (await sqlRun('SELECT name FROM segments WHERE id = ? AND team_id = ?', [id, teamId]))[0] : null
    if (!id || !segment) return response.json({ error: 'Segment not found' }, 404)
    const campaign = await waitingCampaign(teamId, target => target.segmentId === id)
    if (campaign) return response.json({ error: `The campaign "${campaign}" is for this segment. Send, change or cancel it first.` }, 409)

    await sqlTransaction(async (run) => {
      await run('DELETE FROM segment_rules WHERE team_id = ? AND segment_id = ?', [teamId, id])
      await run('DELETE FROM segment_snapshots WHERE team_id = ? AND segment_id = ?', [teamId, id])
      await run('DELETE FROM segments WHERE team_id = ? AND id = ?', [teamId, id])
    })
    await writer.audit('segment.deleted', { type: 'Segment', id }, { name: segment.name })
    return response.json({ data: { id } })
  },
})
