import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { verifySendingDomain } from '../../Hq/apps'
import { appFor, domainDeps, json, jsonObject } from '../../Hq/http'

/** POST /api/v1/sending-domain/verify, by send key. */
export default new Action({
  name: 'Verify Sending Domain',
  description: 'Looks up a connected app\'s DNS records and says what was found',
  method: 'POST',
  async handle(request: RequestInstance) {
    const app = await appFor(request, 'domain', 30)
    if (app instanceof Response)
      return app
    const result = await verifySendingDomain(app, jsonObject(request).domain, domainDeps)
    return result.ok ? json({ data: result.data }) : json({ error: result.error }, result.status)
  },
})
