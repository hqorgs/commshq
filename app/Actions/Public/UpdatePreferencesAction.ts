import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { config } from '@stacksjs/config'
import { response } from '@stacksjs/router'
import Contact from '../../Models/Contact'
import type { ConsentChannel } from '../../Support/consentLedger'
import { appendConsentOnce, consentIdempotencyKey, consentStateMatches, findActiveSuppression, findLatestConsent } from '../../Support/consentLedger'
import { consentAllows } from '../../Support/emailDelivery'
import { parsePreferenceChoice } from '../../Support/preferencePolicy'
import { verifyPublicToken } from '../../Support/signedToken'
import { contactAddress, optOut, personMayLift, sendConfirmation } from '../../Support/subscription'

export default new Action({
  name: 'Update Public Preferences',
  description: 'Applies opt-outs and starts verified channel opt-ins',
  method: 'POST',
  async handle(request: RequestInstance) {
    const rawToken = String(request.getParam('token') || '')
    const payload = verifyPublicToken(rawToken, String(config.app.key))
    if (!payload || payload.purpose !== 'preferences')
      return response.json({ error: 'Preference link is invalid or expired' }, 400)

    const contact = await Contact.where('id', payload.contactId).where('team_id', payload.teamId).first()
    if (!contact) return response.json({ error: 'Preference link is invalid or expired' }, 400)
    const { teamId } = payload

    /** Record the wish to be written to again, and answer its key, or null when there is nothing to ask. */
    const requestOptIn = async (channel: ConsentChannel): Promise<string | null> => {
      const recipient = contactAddress(contact, channel)
      if (!recipient || await consentAllows(teamId, channel, recipient) || !personMayLift(await findActiveSuppression(teamId, channel, recipient)))
        return null
      const latest = await findLatestConsent(teamId, channel, recipient)
      if (consentStateMatches(latest, 'requested', 'preference_center'))
        return String(latest.idempotencyKey || latest.idempotency_key)
      const key = consentIdempotencyKey({ scope: 'preferences', token: rawToken, channel, action: 'requested', predecessorId: latest?.id })
      await appendConsentOnce({ teamId, recipient, channel, action: 'requested', source: 'preference_center', idempotencyKey: key, proof: JSON.stringify({ signedPreferenceToken: true }) })
      return key
    }

    const result = { emailConfirmationRequired: false, smsStartRequired: false }
    const wantsEmail = parsePreferenceChoice(request.get('email'))
    if (wantsEmail === false) {
      await optOut({ teamId, contact, channel: 'email', token: rawToken, source: 'preference_center' })
    }
    else if (wantsEmail === true) {
      const key = await requestOptIn('email')
      if (key) {
        await sendConfirmation({ teamId, contactId: Number(contact.id), email: contactAddress(contact, 'email'), key })
        result.emailConfirmationRequired = true
      }
    }

    const wantsSms = parsePreferenceChoice(request.get('sms'))
    if (wantsSms === false)
      await optOut({ teamId, contact, channel: 'sms', token: rawToken, source: 'preference_center' })
    // The carrier lets nothing through to a number that said STOP, so the
    // START has to come from the phone itself.
    else if (wantsSms === true)
      result.smsStartRequired = !!await requestOptIn('sms')

    if (request.headers.get('accept')?.includes('text/html'))
      return response.redirect('/preferences-saved', 303)

    return response.json({ updated: true, ...result })
  },
})
