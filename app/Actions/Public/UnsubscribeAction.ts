import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { config } from '@stacksjs/config'
import { response } from '@stacksjs/router'
import Contact from '../../Models/Contact'
import { wantsHtml } from '../../Support/formSettings'
import { escapeHtml, pageResponse } from '../../Support/publicResponse'
import { verifyPublicToken } from '../../Support/signedToken'
import { contactAddress, optOut } from '../../Support/subscription'

export default new Action({
  name: 'Public Unsubscribe', description: 'Applies one-click channel suppression', method: 'POST',
  async handle(request: RequestInstance) {
    const rawToken = String(request.getParam('token') || '')
    const payload = verifyPublicToken(rawToken, String(config.app.key))
    if (!payload || !['unsubscribe', 'preferences'].includes(payload.purpose)) return response.json({ error: 'Unsubscribe link is invalid or expired' }, 400)
    const contact = await Contact.where('id', payload.contactId).where('team_id', payload.teamId).first()
    if (!contact) return response.json({ error: 'Unsubscribe link is invalid or expired' }, 400)
    await optOut({ teamId: payload.teamId, contact, channel: payload.channel, token: rawToken, source: 'one_click' })
    // The button on the unsubscribe page is a plain form post; a mail
    // client's one-click POST and a script both take JSON.
    if (wantsHtml(request.headers.get('accept')))
      return pageResponse('You are unsubscribed', `<p>${escapeHtml(contactAddress(contact, payload.channel))} will not get any more ${payload.channel === 'sms' ? 'texts' : 'emails'} from this list.</p>`)
    return response.json({ unsubscribed: true })
  },
})
