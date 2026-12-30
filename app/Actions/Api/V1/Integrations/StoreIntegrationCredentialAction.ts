import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { isGooglePlacesApiKey } from '../../../../Support/googleBusinessProvider'
import { canManageIntegrations, connectorFor, normalizeCredential } from '../../../../Support/integrationConnectors'
import { storeCredential } from '../../../../Support/integrationCredentials'

/**
 * Store a pasted key. `IntegrationCredential` publishes no generated create,
 * rightly: its value is guarded and encrypted. Services that support OAuth
 * sign-in can also be connected through that flow (see ConnectGoogleAction).
 */
export default new Action({
  name: 'Store Integration Credential',
  description: 'Encrypts and stores the credential a workspace uses for one service',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageIntegrations(membership?.role)) return response.json({ error: 'Connecting a service requires an admin or owner role' }, 403)

    const connector = connectorFor(request.get('provider'))
    if (!connector) return response.json({ error: 'No connector is available for that service' }, 422)
    if (!connector.apiKey) return response.json({ error: 'Connect that service by signing in to it' }, 422)

    const secret = normalizeCredential(request.get('value'))
    if (!secret) return response.json({ error: 'value must be the credential, 8 to 4096 characters with no spaces' }, 422)
    if (connector.provider === 'google_business' && !isGooglePlacesApiKey(secret))
      return response.json({ error: 'For Google, paste a Google Places API key (starting with AIza) or use Sign in with Google for Business Profile OAuth.' }, 422)

    return response.json({ data: await storeCredential({ teamId, userId: Number(user.id), connector, secret }) }, 201)
  },
})
