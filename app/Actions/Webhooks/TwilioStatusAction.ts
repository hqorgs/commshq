import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { normalizePhone } from '../../Support/deliveryPolicy'
import { recordTextStatus } from '../../Support/smsConsent'
import { platformTwilioFields } from '../../Support/twilioCompliance'

/** What became of a text CommsHQ sent. `ref`, in the address it was given, names the send. */
export default new Action({
  name: 'Twilio Status',
  description: 'Records whether a text was delivered',
  method: 'POST',
  async handle(request: RequestInstance) {
    const fields = await platformTwilioFields(request)
    if (!fields)
      return response.json({ error: 'Invalid webhook signature' }, 401)
    const ref = new URL(request.url).searchParams.get('ref') || ''
    if (/^[0-9a-f-]{36}$/i.test(ref))
      await recordTextStatus({ ref, status: String(fields.MessageStatus || ''), errorCode: String(fields.ErrorCode || ''), to: normalizePhone(fields.To) ?? '' })
    return new Response(null, { status: 204 })
  },
})
