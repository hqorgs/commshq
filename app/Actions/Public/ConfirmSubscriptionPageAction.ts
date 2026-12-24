import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { confirmedPage, expiredConfirmLink, openConfirmLink } from '../../Support/confirmLink'
import { findConsentByKey } from '../../Support/consentLedger'
import { escapeHtml, pageResponse } from '../../Support/publicResponse'
import { confirmationKey, contactAddress } from '../../Support/subscription'

/**
 * What the confirmation link in an email opens.
 *
 * It asks rather than acts, as the unsubscribe page does. Mail providers and
 * link scanners fetch every link in a message, so a GET that confirmed would
 * subscribe people who never read it, and record a consent nobody gave.
 */
export default new Action({
  name: 'Confirm Subscription Page',
  description: 'Shows the confirm button for a double opt-in link',
  method: 'GET',
  async handle(request: RequestInstance) {
    const link = await openConfirmLink(request)
    if (!link)
      return expiredConfirmLink()
    if (await findConsentByKey(link.payload.teamId, confirmationKey(link.token, link.payload.channel)))
      return link.landing ? response.redirect(link.landing) : confirmedPage(contactAddress(link.contact, link.payload.channel), link.listName)
    const list = link.listName ? ` from ${escapeHtml(link.listName)}` : ''
    return pageResponse(
      'Confirm your subscription',
      `<p>Send emails${list} to ${escapeHtml(contactAddress(link.contact, link.payload.channel))}.</p><form method="post" action="/confirm/${escapeHtml(encodeURIComponent(link.token))}"><button type="submit">Confirm subscription</button></form>`,
    )
  },
})
