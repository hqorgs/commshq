import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { registerSendingDomain } from '../../Hq/apps'
import { appFor, domainDeps, json, jsonObject } from '../../Hq/http'

/** POST /api/v1/sending-domain, by send key. */
export default new Action({
  name: 'Register Sending Domain',
  description: 'Registers a connected app\'s domain and answers its DNS records',
  method: 'POST',
  async handle(request: RequestInstance) {
    const app = await appFor(request, 'domain', 30)
    if (app instanceof Response)
      return app
    const result = await registerSendingDomain(app, jsonObject(request).domain, domainDeps)
    return result.ok ? json({ data: result.data }) : json({ error: result.error }, result.status)
  },
})
