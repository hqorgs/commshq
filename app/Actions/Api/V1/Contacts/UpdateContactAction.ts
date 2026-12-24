import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { isUniqueViolation } from '@stacksjs/orm'
import { response } from '@stacksjs/router'
import Contact from '../../../../Models/Contact'
import { findActiveSuppression } from '../../../../Support/consentLedger'
import { contactRoom, readContact } from '../../../../Support/contacts'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/**
 * Correct a contact's details, or archive and bring back.
 *
 * Whether they may be written to is not here: `unsubscribed` and `suppressed`
 * are decided by the person and by the mail server, never typed in.
 */
export default new Action({
  name: 'Update Contact',
  description: 'Changes the details a workspace holds about a contact',
  method: 'PATCH',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    const id = pathId(request)
    if (!id) return response.json({ error: 'Contact id must be a positive integer' }, 422)
    const contact = await Contact.where('id', id).where('team_id', teamId).first()
    if (!contact) return response.json({ error: 'Contact not found' }, 404)

    const read = readContact({ email: request.get('email'), phone: request.get('phone'), firstName: request.get('firstName') ?? request.get('first_name'), lastName: request.get('lastName') ?? request.get('last_name') })
    if (!read.ok) return response.json({ error: read.error }, 422)
    const changes: Record<string, unknown> = { ...read.fields }
    const after = { email: contact.email, phone: contact.phone, ...read.fields }
    if (!after.email && !after.phone) return response.json({ error: 'A contact needs an email address or a phone number' }, 422)

    const status = request.get('status')
    if (status !== undefined && status !== null && status !== contact.status) {
      if (status === 'archived') {
        changes.status = 'archived'
      }
      else if (status === 'active' && contact.status === 'archived') {
        if (await contactRoom(teamId) === 0) return response.json({ error: 'This workspace holds as many contacts as its plan allows' }, 402)
        // Back as they were: somebody who had left has still left.
        changes.status = after.email && await findActiveSuppression(teamId, 'email', String(after.email)) ? 'unsubscribed' : 'active'
      }
      else {
        return response.json({ error: 'A contact can be archived, or brought back from the archive. Unsubscribing is up to them.' }, 422)
      }
    }
    if (Object.keys(changes).length === 0) return response.json({ error: 'Send something to change' }, 422)

    try {
      await Contact.forceUpdate(id, changes)
    }
    catch (error) {
      if (isUniqueViolation(error)) return response.json({ error: 'Another contact in this workspace has that email address' }, 409)
      throw error
    }
    await writer.audit('contact.updated', { type: 'Contact', id }, { fields: Object.keys(changes) })
    return response.json({ data: await Contact.where('id', id).where('team_id', teamId).first() })
  },
})
