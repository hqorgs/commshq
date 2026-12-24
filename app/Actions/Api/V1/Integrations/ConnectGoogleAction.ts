import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { googleClient, googleConsentUrl, googleState } from '../../../../Support/googleBusinessAuth'
import { canManageIntegrations, connectorFor } from '../../../../Support/integrationConnectors'

/** Where to send someone who wants to connect the Google account behind their listings. */
export default new Action({
  name: 'Connect Google Business',
  description: 'Starts Google sign-in for a workspace\'s business listings',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageIntegrations(membership?.role)) return response.json({ error: 'Connecting a service requires an admin or owner role' }, 403)

    const client = googleClient()
    if (!client || !connectorFor('google_business')) return response.json({ error: 'Google sign-in is not set up on this server', code: 'NOT_CONFIGURED' }, 503)
    return response.json({ data: { url: googleConsentUrl(client, googleState(teamId, Number(user.id))) } })
  },
})
