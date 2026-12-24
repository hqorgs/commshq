import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import DataRequest from '../../../../Models/DataRequest'
import { contactRecord } from '../../../../Support/contacts'
import { canManageTeam } from '../../../../Support/teamAccess'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Everything held about one person, as a file to give them when they ask for it. */
export default new Action({
  name: 'Contact Data',
  description: 'Downloads everything the workspace holds about one contact',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    if (!canManageTeam(writer.role)) return response.json({ error: 'Downloading a contact\'s data requires an admin or owner role' }, 403)
    const id = pathId(request)
    if (!id) return response.json({ error: 'Contact id must be a positive integer' }, 422)
    const requestedAt = new Date().toISOString()
    const record = await contactRecord(teamId, id)
    if (!record) return response.json({ error: 'Contact not found' }, 404)
    await DataRequest.forceCreate({ team_id: teamId, contact_id: id, type: 'export', status: 'completed', requestedAt, completedAt: new Date().toISOString(), proof: JSON.stringify({ sections: Object.keys(record) }) })
    await writer.audit('contact.exported', { type: 'Contact', id })
    return new Response(JSON.stringify(record, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': `attachment; filename="contact-${id}.json"`, 'cache-control': 'no-store' } })
  },
})
