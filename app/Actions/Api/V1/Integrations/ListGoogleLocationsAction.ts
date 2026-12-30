import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import IntegrationCredential from '../../../../Models/IntegrationCredential'
import { activeTeam } from '../../../../Support/activeTeam'
import { googleAccessToken } from '../../../../Support/googleBusinessAuth'
import { isGooglePlacesApiKey, listGoogleBusinessLocations } from '../../../../Support/googleBusinessProvider'
import { canManageIntegrations, connectorFor } from '../../../../Support/integrationConnectors'
import { ProviderRequestError } from '../../../../Support/reputationProviderTypes'

/** Lists the Google Business Profile locations managed by the workspace's connected Google account. */
export default new Action({
  name: 'List Google Business Locations',
  description: 'Lists Google Business Profile locations for the connected workspace account',
  method: 'GET',

  async handle(request) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageIntegrations(membership?.role)) return response.json({ error: 'Listing Google locations requires an admin or owner role' }, 403)
    if (!connectorFor('google_business')) return response.json({ error: 'Google Reviews is not enabled on this server', code: 'NOT_CONFIGURED' }, 503)

    const credential = await IntegrationCredential.where('team_id', teamId).where('provider', 'google_business').first()
    const secret = String(credential?.encryptedValue || '').trim()
    if (!secret) return response.json({ error: 'Connect Google Business on the Integrations page first.' }, 422)
    if (isGooglePlacesApiKey(secret))
      return response.json({ error: 'Location discovery requires Sign in with Google. With a Places API key, enter the Place ID directly.' }, 422)

    try {
      const accessToken = await googleAccessToken(secret)
      const locations = await listGoogleBusinessLocations(accessToken)
      return response.json({ data: locations })
    }
    catch (error) {
      if (error instanceof ProviderRequestError) {
        const status = error.status === 401 ? 401 : error.status === 403 ? 403 : error.status === 404 ? 404 : error.status === 422 ? 422 : error.status === 429 ? 429 : 502
        return response.json({ error: error.message, retryable: error.retryable }, status)
      }
      throw error
    }
  },
})
