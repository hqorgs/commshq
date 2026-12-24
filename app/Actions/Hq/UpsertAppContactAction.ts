import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { upsertContactForApp } from '../../Hq/apps'
import { appFor, json, jsonObject } from '../../Hq/http'
import { sqlAppStore } from '../../Hq/service'

/** POST /api/v1/app/contacts, by send key. */
export default new Action({
  name: 'Upsert App Contact',
  description: 'Adds or updates a contact for a connected app',
  method: 'POST',
  async handle(request: RequestInstance) {
    const app = await appFor(request, 'contacts', 300)
    if (app instanceof Response)
      return app
    const result = await upsertContactForApp(app, jsonObject(request), { store: sqlAppStore })
    return result.ok ? json(result.data, result.status) : json({ error: result.error }, result.status)
  },
})
