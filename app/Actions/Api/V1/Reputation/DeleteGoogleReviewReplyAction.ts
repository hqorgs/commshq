import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import AuditEvent from '../../../../Models/AuditEvent'
import IntegrationCredential from '../../../../Models/IntegrationCredential'
import MonitoredProfile from '../../../../Models/MonitoredProfile'
import ReputationMention from '../../../../Models/ReputationMention'
import { checkInput } from '../../../../Support/actionInput'
import { activeTeam } from '../../../../Support/activeTeam'
import { googleAccessToken } from '../../../../Support/googleBusinessAuth'
import { deleteGoogleReviewReply, googleReviewResourceName, isGooglePlacesApiKey } from '../../../../Support/googleBusinessProvider'
import { canTriageReputation } from '../../../../Support/reputationPolicy'
import { ProviderRequestError } from '../../../../Support/reputationProviderTypes'

function stripReplyFromRaw(rawValue: unknown): string {
  let parsed: Record<string, unknown> = {}
  if (typeof rawValue === 'string') {
    try {
      const candidate = JSON.parse(rawValue)
      if (candidate && typeof candidate === 'object')
        parsed = { ...(candidate as Record<string, unknown>) }
    }
    catch {
      parsed = {}
    }
  }
  delete parsed.reviewReply
  return JSON.stringify(parsed)
}

export default new Action({
  name: 'Delete Google Review Reply',
  description: 'Deletes the owner reply from a Google Business Profile review',
  method: 'DELETE',

  async handle(request) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canTriageReputation(membership?.role)) return response.json({ error: 'Removing a review reply requires a workspace member role' }, 403)

    const path = await checkInput<{ id: number }>({ id: request.getParam('id') }, { id: { validator: 'PositiveId', message: 'Mention id must be a positive integer' } })
    if (!path.ok) return response.json({ error: path.message }, 422)

    const mention = await ReputationMention.where('id', path.value.id).where('team_id', teamId).first()
    if (!mention) return response.json({ error: 'Mention not found' }, 404)
    if (String(mention.platform) !== 'google_business')
      return response.json({ error: 'Direct replies are only supported for Google Business reviews' }, 422)

    const profile = await MonitoredProfile.where('id', Number(mention.monitored_profile_id)).where('team_id', teamId).first()
    const reviewName = googleReviewResourceName(mention, profile?.externalId ? String(profile.externalId) : null)
    if (!reviewName)
      return response.json({ error: 'This review was synced from Google Places (read-only).' }, 422)

    const credential = await IntegrationCredential.where('team_id', teamId).where('provider', 'google_business').first()
    const secret = String(credential?.encryptedValue || '').trim()
    if (!secret || isGooglePlacesApiKey(secret))
      return response.json({ error: 'Removing replies requires Sign in with Google.' }, 422)

    try {
      const accessToken = await googleAccessToken(secret)
      await deleteGoogleReviewReply(accessToken, reviewName)
      const now = new Date().toISOString()
      await ReputationMention.forceUpdate(mention.id, {
        status: mention.status === 'responded' ? 'triaged' : mention.status,
        respondedAt: null,
        respondedBy: null,
        raw: stripReplyFromRaw(mention.raw),
      })
      await AuditEvent.forceCreate({
        team_id: teamId,
        user_id: Number(user.id),
        action: 'reputation_mention.reply_deleted',
        subjectType: 'ReputationMention',
        subjectId: String(mention.id),
        metadata: JSON.stringify({ platform: 'google_business' }),
        occurredAt: now,
      })
      const updated = await ReputationMention.where('id', mention.id).where('team_id', teamId).first()
      return response.json({ data: updated })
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
