import { HttpError } from '@stacksjs/error-handling'
import { Middleware } from '@stacksjs/router'
import { LINK_IN_NAME_MESSAGE, nameContainsLink } from '../Support/signup-guard'

/**
 * SignupGuard Middleware
 *
 * Refuses a signup whose name carries a link, before the framework's
 * RegisterAction runs, so nothing is written and no welcome email goes out.
 * This app has no RegisterAction of its own (POST /register falls through to
 * the framework default), so the check lives here rather than in an override
 * that would have to copy the whole action. `app/Support/signup-guard.ts`
 * explains the spam it stops.
 *
 * Usage: route.post('/register', 'Actions/Auth/RegisterAction').middleware('signup-guard')
 */
export default new Middleware({
  name: 'signup-guard',
  priority: 2,

  handle(request) {
    const req = request as unknown as { get?: (key: string) => unknown }
    const name = typeof req.get === 'function' ? req.get('name') : undefined
    if (nameContainsLink(name))
      throw new HttpError(422, LINK_IN_NAME_MESSAGE)
  },
})
