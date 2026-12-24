import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { expiredConfirmLink, openConfirmLink } from '../../Support/confirmLink'
import { pageResponse } from '../../Support/publicResponse'
import { confirmOptIn } from '../../Support/subscription'

/** The button on the confirmation page. */
export default new Action({
  name: 'Confirm Subscription',
  description: 'Confirms a double opt-in token',
  method: 'POST',
  async handle(request: RequestInstance) {
    const link = await openConfirmLink(request)
    if (!link)
      return expiredConfirmLink()
    const confirmed = await confirmOptIn({ teamId: link.payload.teamId, contact: link.contact, channel: link.payload.channel, token: link.token, form: link.form })
    // 303, so a success page on another site is fetched and not posted to.
    return confirmed
      ? response.redirect(link.landing, 303)
      : pageResponse('We could not add this address', '<p>It was blocked from this list. Write to whoever runs the list and ask them to add you back.</p>', 409)
  },
})
