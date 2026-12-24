import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { config } from '@stacksjs/config'
import { response } from '@stacksjs/router'
import Contact from '../../Models/Contact'
import type { ConsentChannel } from '../../Support/consentLedger'
import { consentAllows } from '../../Support/emailDelivery'
import { wantsHtml } from '../../Support/formSettings'
import { escapeHtml, expiredLink, pageResponse } from '../../Support/publicResponse'
import { verifyPublicToken } from '../../Support/signedToken'
import { contactAddress } from '../../Support/subscription'

async function channelPreference(teamId: number, channel: ConsentChannel, recipient: string) {
  return { available: !!recipient, enabled: !!recipient && await consentAllows(teamId, channel, recipient) }
}

/** One channel's two choices, with the one in force picked. Nothing for a channel they have no address for. */
function channelChoice(name: ConsentChannel, label: string, address: string, preference: { available: boolean, enabled: boolean }): string {
  if (!preference.available)
    return ''
  const option = (value: string, text: string, checked: boolean) => `<label><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}>${text}</label>`
  return `<fieldset><legend>${label}</legend><p>${escapeHtml(address)}</p>${option('enabled', 'Send them', preference.enabled)}${option('disabled', 'Stop them', !preference.enabled)}</fieldset>`
}

export default new Action({
  name: 'Public Preferences',
  description: 'Returns consent-aware channel preferences for a signed contact token',
  method: 'GET',
  async handle(request: RequestInstance) {
    const html = wantsHtml(request.headers.get('accept'))
    const token = String(request.getParam('token') || '')
    const payload = verifyPublicToken(token, String(config.app.key))
    if (!payload || payload.purpose !== 'preferences')
      return expiredLink(html)

    const contact = await Contact.where('id', payload.contactId).where('team_id', payload.teamId).first()
    if (!contact) return expiredLink(html)

    const email = contactAddress(contact, 'email')
    const sms = contactAddress(contact, 'sms')
    const [emailPreference, smsPreference] = await Promise.all([
      channelPreference(payload.teamId, 'email', email),
      channelPreference(payload.teamId, 'sms', sms),
    ])

    const preferences = {
      contact: { email, phone: sms },
      channels: { email: emailPreference, sms: smsPreference },
    }
    if (html) {
      const channels = [
        channelChoice('email', 'Email', email, emailPreference),
        channelChoice('sms', 'Texts', sms, smsPreference),
      ].join('')
      return pageResponse('Choose what you get', channels
        ? `<form method="post" action="/preferences/${escapeHtml(encodeURIComponent(token))}">${channels}<button type="submit">Save</button></form>`
        : '<p>Nothing is sent to you from here.</p>')
    }

    return response.json(preferences)
  },
})
