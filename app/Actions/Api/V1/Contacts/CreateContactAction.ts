import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { isUniqueViolation } from '@stacksjs/orm'
import { response } from '@stacksjs/router'
import Audience from '../../../../Models/Audience'
import Contact from '../../../../Models/Contact'
import { addMembers, attestConsent, contactRoom, readContact } from '../../../../Support/contacts'
import { teamWriter } from '../../../../Support/teamWriter'

/** What somebody states when they add an address that agreed elsewhere. */
export const CONSENT_STATEMENT = 'This person agreed to receive email from this workspace'

export default new Action({
  name: 'Create Contact',
  description: 'Adds one person to the workspace, within its plan',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId, userId } = writer

    const read = readContact({ email: request.get('email'), phone: request.get('phone'), firstName: request.get('firstName') ?? request.get('first_name'), lastName: request.get('lastName') ?? request.get('last_name') })
    if (!read.ok) return response.json({ error: read.error }, 422)
    if (!read.fields.email && !read.fields.phone) return response.json({ error: 'An email address or a phone number is required' }, 422)
    const audienceId = Number(request.get('audienceId') || 0)
    if (audienceId && !await Audience.where('id', audienceId).where('team_id', teamId).first()) return response.json({ error: 'Audience not found' }, 404)
    if (await contactRoom(teamId) === 0) return response.json({ error: 'This workspace holds as many contacts as its plan allows' }, 402)

    let contact
    try {
      contact = await Contact.forceCreate({ team_id: teamId, ...read.fields, status: 'active', source: 'dashboard', properties: JSON.stringify({}) })
    }
    catch (error) {
      if (isUniqueViolation(error)) return response.json({ error: 'That email address is already a contact in this workspace' }, 409)
      throw error
    }
    const id = Number(contact.id)
    const consent = [true, 'true', 1, '1'].includes(request.get('consent'))
    const held = consent && read.fields.email
      ? await attestConsent({ teamId, userId, channel: 'email', recipients: [read.fields.email], source: 'dashboard', statement: CONSENT_STATEMENT })
      : []
    if (audienceId) await addMembers(teamId, audienceId, [id])
    await writer.audit('contact.created', { type: 'Contact', id }, { consent, audienceId: audienceId || null })
    return response.json({ data: await Contact.where('id', id).where('team_id', teamId).first(), heldBack: held.length > 0 }, 201)
  },
})
