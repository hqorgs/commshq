import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { config } from '@stacksjs/config'
import { resourcesPath } from '@stacksjs/path'
import { response } from '@stacksjs/router'
import { renderTemplate } from '@stacksjs/stx'
import Contact from '../../Models/Contact'
import type { ConsentChannel } from '../../Support/consentLedger'
import { consentAllows } from '../../Support/emailDelivery'
import { verifyPublicToken } from '../../Support/signedToken'
import { contactAddress } from '../../Support/subscription'

async function channelPreference(teamId: number, channel: ConsentChannel, recipient: string) {
  return { available: !!recipient, enabled: !!recipient && await consentAllows(teamId, channel, recipient) }
}

export default new Action({
  name: 'Public Preferences',
  description: 'Returns consent-aware channel preferences for a signed contact token',
  method: 'GET',
  async handle(request: RequestInstance) {
    const payload = verifyPublicToken(String(request.getParam('token') || ''), String(config.app.key))
    if (!payload || payload.purpose !== 'preferences')
      return response.json({ error: 'Preference link is invalid or expired' }, 400)

    const contact = await Contact.where('id', payload.contactId).where('team_id', payload.teamId).first()
    if (!contact) return response.json({ error: 'Preference link is invalid or expired' }, 400)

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
    if (request.headers.get('accept')?.includes('text/html')) {
      const html = await renderTemplate(resourcesPath('templates/public-preferences.stx'), {
        context: { token: request.getParam('token'), ...preferences },
        options: {
          componentsDir: resourcesPath('components'),
          layoutsDir: resourcesPath('views/layouts'),
          partialsDir: resourcesPath('views/partials'),
        },
      })
      return new Response(html, {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    }

    return response.json(preferences)
  },
})
