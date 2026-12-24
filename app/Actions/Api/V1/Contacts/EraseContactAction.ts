import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import DataRequest from '../../../../Models/DataRequest'
import { eraseContact } from '../../../../Support/contacts'
import { canManageTeam } from '../../../../Support/teamAccess'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Deletes a person and everything held about them, and keeps a note that it was done. */
export default new Action({
  name: 'Erase Contact',
  description: 'Permanently removes a contact and the personal data held about them',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    if (!canManageTeam(writer.role)) return response.json({ error: 'Erasing a contact requires an admin or owner role. You can archive them instead.' }, 403)
    const id = pathId(request)
    if (!id) return response.json({ error: 'Contact id must be a positive integer' }, 422)

    const requestedAt = new Date().toISOString()
    const erased = await eraseContact(teamId, id)
    if (!erased) return response.json({ error: 'Contact not found' }, 404)
    // Counts only. A record of who was erased would be a record of them.
    await DataRequest.forceCreate({ team_id: teamId, type: 'erasure', status: 'completed', requestedAt, completedAt: new Date().toISOString(), proof: JSON.stringify(erased) })
    await writer.audit('contact.erased', { type: 'Contact', id }, erased)
    return response.json({ data: { id, erased } })
  },
})
