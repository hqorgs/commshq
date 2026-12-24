import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import Audience from '../../../../Models/Audience'
import { campaignAudienceId } from '../../../../Support/campaignDelivery'
import { sqlRun, sqlTransaction } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/**
 * Delete an audience and keep the people in it.
 *
 * The generated delete could not: every membership points at the audience.
 * Refused while something still sends to it or fills it, because a campaign
 * whose audience is gone would otherwise be a campaign to nobody.
 */
export default new Action({
  name: 'Delete Audience',
  description: 'Removes an audience, leaving its contacts in the workspace',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    const id = pathId(request)
    const audience = id ? await Audience.where('id', id).where('team_id', teamId).first() : null
    if (!id || !audience) return response.json({ error: 'Audience not found' }, 404)

    const [form] = await sqlRun('SELECT name FROM form_definitions WHERE team_id = ? AND audience_id = ? AND CAST(status AS TEXT) <> ? LIMIT 1', [teamId, id, 'archived'])
    if (form) return response.json({ error: `The form "${form.name}" adds people to this audience. Archive the form first.` }, 409)
    const waiting = await sqlRun('SELECT name, segment_definition FROM campaigns WHERE team_id = ? AND CAST(status AS TEXT) NOT IN (?, ?, ?, ?, ?)', [teamId, 'sent', 'failed', 'cancelled', 'completed', 'archived'])
    const campaign = waiting.find(row => campaignAudienceId(row.segment_definition) === id)
    if (campaign) return response.json({ error: `The campaign "${campaign.name}" is for this audience. Send, change or cancel it first.` }, 409)

    await sqlTransaction(async (run) => {
      await run('DELETE FROM audience_memberships WHERE team_id = ? AND audience_id = ?', [teamId, id])
      for (const table of ['audience_imports', 'audience_exports', 'form_definitions'])
        await run(`UPDATE ${table} SET audience_id = NULL WHERE team_id = ? AND audience_id = ?`, [teamId, id])
      await run('DELETE FROM audiences WHERE team_id = ? AND id = ?', [teamId, id])
    })
    await writer.audit('audience.deleted', { type: 'Audience', id }, { name: audience.name })
    return response.json({ data: { id } })
  },
})
