import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import Audience from '../../../../Models/Audience'
import { refreshMemberCount } from '../../../../Support/audienceMembership'
import { addMembers } from '../../../../Support/contacts'
import { sqlRun } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

const ids = (value: unknown): number[] => [...new Set((Array.isArray(value) ? value : []).map(Number).filter(id => Number.isSafeInteger(id) && id > 0))]

/** Put contacts in an audience and take them out, picked by hand. */
export default new Action({
  name: 'Update Audience Members',
  description: 'Adds contacts to an audience and removes them from it',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    const id = pathId(request)
    if (!id || !await Audience.where('id', id).where('team_id', teamId).first()) return response.json({ error: 'Audience not found' }, 404)
    const add = ids(request.get('add'))
    const remove = ids(request.get('remove'))
    if (add.length + remove.length === 0) return response.json({ error: 'Pick at least one contact' }, 422)
    if (add.length + remove.length > 500) return response.json({ error: 'Change up to 500 contacts at a time' }, 422)

    const added = add.length > 0 ? await addMembers(teamId, id, add, { rejoin: true }) : 0
    const removed = remove.length > 0
      ? (await sqlRun(`DELETE FROM audience_memberships WHERE team_id = ? AND audience_id = ? AND contact_id IN (${remove.map(() => '?').join(', ')}) RETURNING id`, [teamId, id, ...remove])).length
      : 0
    if (removed > 0) await refreshMemberCount(teamId, id)
    await writer.audit('audience.members_changed', { type: 'Audience', id }, { added, removed })
    return response.json({ data: { added, removed } })
  },
})
