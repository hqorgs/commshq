import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { canManageSending } from '../../../../Support/senderDomains'
import { sqlRun } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/**
 * Remove a sender. It takes the same role as adding one: the generated
 * delete let any member take away the address a workspace sends from.
 */
export default new Action({
  name: 'Delete Sender Identity',
  description: 'Removes one of the active workspace\'s senders',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    if (!canManageSending(writer.role)) return response.json({ error: 'Sending setup requires an admin or owner role' }, 403)

    const id = pathId(request)
    const row = (await sqlRun('DELETE FROM sender_identities WHERE id = ? AND team_id = ? RETURNING address', [id ?? 0, writer.teamId]))[0]
    if (!row) return response.json({ error: 'Sender not found' }, 404)

    await writer.audit('sender_identity.deleted', { type: 'SenderIdentity', id }, { address: row.address })
    return response.json({ data: { id, deleted: true } })
  },
})
