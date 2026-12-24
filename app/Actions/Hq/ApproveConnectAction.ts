import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { ConnectRefusedError } from '../../Hq/apps'
import { inviteBundle } from '../../Hq/bundle'
import { json, jsonObject, sameOrigin, userId } from '../../Hq/http'
import { rateLimit } from '../../Hq/limits'
import { hq } from '../../Hq/service'
import { activeTeam } from '../../Support/activeTeam'

const APPROVE_LIMIT = 10
const APPROVE_WINDOW_MS = 60_000

/**
 * The approve page's button. Cookie-authenticated, so it checks the Origin:
 * approving hands keys that send mail as the workspace to whoever holds the
 * code. The confirmation code is the framework's to check; wrong guesses are
 * limited per person here, since six characters at ten tries a minute cannot
 * be guessed within the ten minutes a connect lives.
 */
export default new Action({
  name: 'Approve HQ Connect',
  description: 'Approves a CLI connect for the workspace open in the dashboard',
  method: 'POST',
  async handle(request: RequestInstance) {
    if (!sameOrigin(request))
      return json({ error: 'forbidden' }, 403)
    const id = await userId(request)
    if (id === null)
      return json({ error: 'unauthorized' }, 401)

    const limit = rateLimit(`hq-approve:${id}`, APPROVE_LIMIT, APPROVE_WINDOW_MS)
    if (!limit.ok)
      return json({ error: 'Too many attempts. Wait a minute and try again.' }, 429, { 'Retry-After': String(limit.retryAfter) })

    const body = jsonObject(request)
    try {
      // The workspace open in the dashboard, chosen with the switcher.
      const team = await activeTeam(request)
      const result = await hq.approveConnect(String(request.params?.code ?? ''), { id, team }, body.confirm)
      if (!result.ok) {
        if (result.reason === 'confirmation_mismatch')
          return json({ error: 'That code does not match. Enter the confirmation code your terminal is showing.', reason: result.reason }, 422)
        return json({
          error: result.reason === 'already_approved'
            ? 'This connection was already approved.'
            : 'This connection request has expired. Run the command again.',
          reason: result.reason,
        }, result.reason === 'already_approved' ? 409 : 410)
      }
      return json({ ok: true, project: result.project, bundleSent: await inviteBundle(body.bundle, Number(id), String(result.project.id)) })
    }
    catch (error) {
      if (error instanceof ConnectRefusedError)
        return json({ error: error.message, reason: error.reason }, 403)
      console.error('[hq] could not approve connect:', error instanceof Error ? error.message : error)
      return json({ error: 'Could not approve the connection. Please try again.' }, 500)
    }
  },
})
