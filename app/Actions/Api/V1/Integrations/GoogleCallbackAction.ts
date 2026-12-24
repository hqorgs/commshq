import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { log } from '@stacksjs/logging'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { googleClient, googleRefreshToken, googleStateMatches } from '../../../../Support/googleBusinessAuth'
import { canManageIntegrations, connectorFor } from '../../../../Support/integrationConnectors'
import { storeCredential } from '../../../../Support/integrationCredentials'

const page = (result: 'connected' | 'cancelled' | 'failed') => response.redirect(`/dashboard/commshq/integrations?google=${result}`, 303)

/**
 * Where Google sends the browser back to.
 *
 * The state is checked against whoever is signed in here and the workspace they
 * have open, so a link with someone else's code cannot connect their Google
 * account to this workspace, or this person's to another.
 */
export default new Action({
  name: 'Google Business Callback',
  description: 'Finishes Google sign-in and stores the connection',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    const client = googleClient()
    const connector = connectorFor('google_business')
    if (!teamId || !user || !client || !connector || !canManageIntegrations(membership?.role)) return page('failed')
    if (!googleStateMatches(request.get('state'), teamId, Number(user.id))) return page('failed')

    const code = String(request.get('code') || '')
    if (!code) return page(request.get('error') === 'access_denied' ? 'cancelled' : 'failed')

    try {
      await storeCredential({ teamId, userId: Number(user.id), connector, secret: await googleRefreshToken(client, code) })
      return page('connected')
    }
    catch (error) {
      log.error(`[integrations] Google sign-in for team ${teamId} did not finish: ${error instanceof Error ? error.message : String(error)}`)
      return page('failed')
    }
  },
})
