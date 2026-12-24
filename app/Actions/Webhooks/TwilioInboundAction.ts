import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { normalizePhone } from '../../Support/deliveryPolicy'
import { smsIntent, smsOptIn, smsOptOut, teamsThatText } from '../../Support/smsConsent'
import { platformTwilioFields, twilioComplianceXml } from '../../Support/twilioCompliance'

/** A reply to CommsHQ's own number. Acted on before it is answered, so "you are unsubscribed" is true when it is read. */
export default new Action({
  name: 'Twilio Inbound',
  description: 'Applies STOP, START and YES replies to every workspace they concern',
  method: 'POST',
  async handle(request: RequestInstance) {
    const fields = await platformTwilioFields(request)
    if (!fields)
      return response.json({ error: 'Invalid webhook signature' }, 401)
    const phone = normalizePhone(fields.From)
    const eventId = String(fields.MessageSid || fields.SmsSid || '')
    if (!phone || !eventId)
      return response.json({ error: 'A sender and a message id are required' }, 422)

    const body = String(fields.Body || '')
    const { intent, keyword } = smsIntent(body)
    let changed = intent !== 'opt-in'
    if (intent === 'opt-out' || intent === 'opt-in') {
      for (const teamId of await teamsThatText(phone)) {
        if (intent === 'opt-out')
          await smsOptOut(teamId, phone, eventId, String(keyword))
        else if (await smsOptIn(teamId, phone, eventId, String(keyword)))
          changed = true
      }
    }
    // A "yes" that nothing was waiting for is a person talking, not a signup.
    return response.xml(twilioComplianceXml(body, !changed || !!fields.OptOutType), 200, { 'Cache-Control': 'no-store' })
  },
})
