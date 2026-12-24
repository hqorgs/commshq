import type { RequestInstance } from '@stacksjs/types'
import { config } from '@stacksjs/config'
import Contact from '../Models/Contact'
import FormDefinition from '../Models/FormDefinition'
import { parseFormSettings } from './formSettings'
import { pageResponse } from './publicResponse'
import { verifyPublicToken } from './signedToken'

/** Who a confirmation link is for, and where they land once confirmed. Null when the link is no good any more. */
export async function openConfirmLink(request: RequestInstance) {
  const token = String(request.getParam('token') || '')
  const payload = verifyPublicToken(token, String(config.app.key))
  if (!payload || payload.purpose !== 'confirm')
    return null
  const contact = await Contact.where('id', payload.contactId).where('team_id', payload.teamId).first()
  if (!contact)
    return null
  // The form's own success page when it has one, so someone who signed up on
  // another site ends up back there, and CommsHQ's generic page otherwise.
  const form = payload.formId ? await FormDefinition.where('id', payload.formId).where('team_id', payload.teamId).first() : null
  const settings = form ? parseFormSettings(form.schemaDocument) : null
  return { token, payload, contact, form, listName: settings?.listName, landing: settings?.successUrl || '/subscription-confirmed' }
}

/** A person clicked this in an email, so a failure is a page, not JSON. */
export function expiredConfirmLink(): Response {
  return pageResponse('This link has expired', '<p>Confirmation links last 48 hours. Sign up again and we will send a fresh one.</p>', 400)
}
