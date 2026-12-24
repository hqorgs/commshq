import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { signupFormForApp } from '../../Hq/apps'
import { appFor, json, jsonObject } from '../../Hq/http'
import { appOrigin, sqlAppStore } from '../../Hq/service'

/**
 * The form an app's own page posts email addresses to. Asked for by key, so
 * the app never has to be given a form id by hand: the first call makes the
 * form and its audience, and every later call answers the same one.
 */
export default new Action({
  name: 'App Signup Form',
  description: 'Makes or finds the signup form of a connected app',
  method: 'POST',
  async handle(request: RequestInstance) {
    const app = await appFor(request, 'form', 30)
    if (app instanceof Response)
      return app
    const result = await signupFormForApp(app, jsonObject(request), { store: sqlAppStore, origin: appOrigin })
    return result.ok ? json({ data: result.data }) : json({ error: result.error }, result.status)
  },
})
