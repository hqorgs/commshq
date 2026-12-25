import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { sendForApp } from '../../Hq/apps'
import { appFor, json, jsonObject } from '../../Hq/http'
import { rateLimit } from '../../Hq/limits'
import { canSignOutbound, fallbackAddress, notifyPaused, sqlAppStore, transport } from '../../Hq/service'
import { MAX_PER_RECIPIENT_PER_HOUR } from '../../Hq/standing'

/** One key's sends a minute. An app that needs more is a campaign, and has its own road. */
const SEND_LIMIT = 120

// One address, one app, one hour: a signup or reset that loops must not
// become a flood in somebody's inbox.
function recipientAllowed(appId: string, address: string, now: Date): boolean {
  return rateLimit(`send:${appId}:${address}`, MAX_PER_RECIPIENT_PER_HOUR, 3_600_000, now.getTime()).ok
}

/** POST /api/v1/send, by send key. */
export default new Action({
  name: 'Send App Email',
  description: 'Sends one transactional email for a connected app',
  method: 'POST',
  async handle(request: RequestInstance) {
    const app = await appFor(request, 'send', SEND_LIMIT)
    if (app instanceof Response)
      return app
    const result = await sendForApp(app, jsonObject(request), { store: sqlAppStore, transport, fallbackAddress, canSign: canSignOutbound, recipientAllowed, notifyPaused })
    if (result.ok)
      return json(result.data, result.status)
    // The all-suppressed 422 names who and why (hqorgs/commshq#40).
    return json(result.suppressed ? { error: result.error, suppressed: result.suppressed } : { error: result.error }, result.status)
  },
})
