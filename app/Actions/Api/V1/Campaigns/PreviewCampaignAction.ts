import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { campaignEmail } from '../../../../Support/campaignMessage'
import { publicUrl } from '../../../../Support/publicUrl'
import { smsSegments } from '../../../../Support/smsDelivery'
import { sqlRun } from '../../../../Support/sqlRun'
import { teamWriter } from '../../../../Support/teamWriter'

const LONGEST = 100_000

/**
 * Show what a message will look like to whoever gets it, before it is saved.
 *
 * It is a POST because the message is in the body, not because it changes
 * anything: nothing is stored and nothing is sent.
 */
export default new Action({
  name: 'Preview Campaign',
  description: 'Renders a message the way its reader will get it',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const text = String(request.get('text') ?? '').trim()
    if (!text) return response.json({ error: 'There is no message to preview' }, 422)
    if (text.length > LONGEST) return response.json({ error: 'That message is too long to preview' }, 422)
    if (request.get('type') === 'sms') return response.json({ data: { type: 'sms', text, segments: smsSegments(text) } })

    const [team] = await sqlRun('SELECT mailing_address FROM teams WHERE id = ?', [writer.teamId])
    const mailingAddress = team?.mailing_address ? String(team.mailing_address) : null
    const body = campaignEmail({ text, template: String(request.get('template') ?? '') }, publicUrl('/unsubscribe/example'), mailingAddress)
    return response.json({ data: { type: 'email', html: body.html, text: body.text, hasMailingAddress: !!mailingAddress } })
  },
})
