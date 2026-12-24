import { Job } from '@stacksjs/queue'
import { releaseDelivery, reserveDelivery } from '../Support/emailDelivery'
import { sendText, smsSegments } from '../Support/smsDelivery'

interface Payload {
  teamId: number
  phone: string
  listName: string
}

/** What a number is asked before it is texted anything else. */
export function smsOptInText(listName: string): string {
  return `${listName}: reply YES to get texts from us. Message frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to cancel.`
}

export default new Job({
  name: 'SendSmsOptIn', description: 'Asks a number typed into a form whether its owner wants texts', queue: 'sms', tries: 3, backoff: [30, 120],
  async handle(payload: Payload) {
    const body = smsOptInText(payload.listName)
    const segments = smsSegments(body)
    if (!await reserveDelivery(payload.teamId, 'sms', segments))
      return { skipped: 'no text allowance' }
    const result = await sendText(payload.phone, body)
    if (result.outcome === 'sent' || result.outcome === 'unknown')
      return { outcome: result.outcome }
    await releaseDelivery(payload.teamId, 'sms', segments)
    if (result.outcome === 'rejected')
      return { outcome: 'rejected', error: result.error }
    throw new Error(result.error)
  },
})
