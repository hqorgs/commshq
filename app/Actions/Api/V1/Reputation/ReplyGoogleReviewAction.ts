import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import AuditEvent from '../../../../Models/AuditEvent'
import IntegrationCredential from '../../../../Models/IntegrationCredential'
import MonitoredProfile from '../../../../Models/MonitoredProfile'
import ReputationMention from '../../../../Models/ReputationMention'
import { checkInput } from '../../../../Support/actionInput'
import { activeTeam } from '../../../../Support/activeTeam'
import { googleAccessToken } from '../../../../Support/googleBusinessAuth'
import { googleReviewResourceName, isGooglePlacesApiKey, replyToGoogleReview } from '../../../../Support/googleBusinessProvider'
import { canTriageReputation } from '../../../../Support/reputationPolicy'
import { ProviderRequestError } from '../../../../Support/reputationProviderTypes'

function mergeReplyIntoRaw(rawValue: unknown, reply: { comment: string, updateTime: string }): string {
  let parsed: Record<string, unknown> = {}
  if (typeof rawValue === 'string') {
    try {
      const candidate = JSON.parse(rawValue)
      if (candidate && typeof candidate === 'object')
        parsed = candidate as Record<string, unknown>
    }
    catch {
      parsed = {}
    }
  }
  return JSON.stringify({ ...parsed, reviewReply: reply })
}

export default new Action({
  name: 'Reply To Google Review',
  description: 'Posts or updates the owner reply on a Google Business Profile review',
  method: 'POST',

  async handle(request) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canTriageReputation(membership?.role)) return response.json({ error: 'Replying to a review requires a workspace member role' }, 403)

    const path = await checkInput<{ id: number }>({ id: request.getParam('id') }, { id: { validator: 'PositiveId', message: 'Mention id must be a positive integer' } })
    if (!path.ok) return response.json({ error: path.message }, 422)

    const comment = String(request.get('comment') || '').trim()
    if (!comment || comment.length > 4096)
      return response.json({ error: 'comment is required and must be 4096 characters or fewer' }, 422)

    const mention = await ReputationMention.where('id', path.value.id).where('team_id', teamId).first()
    if (!mention) return response.json({ error: 'Mention not found' }, 404)
    if (String(mention.platform) !== 'google_business')
      return response.json({ error: 'Direct replies are only supported for Google Business reviews' }, 422)

    const profile = await MonitoredProfile.where('id', Number(mention.monitored_profile_id)).where('team_id', teamId).first()
    const reviewName = googleReviewResourceName(mention, profile?.externalId ? String(profile.externalId) : null)
    if (!reviewName)
      return response.json({ error: 'This review was synced from Google Places (read-only). Connect the listing via Google Business Profile OAuth to reply directly.' }, 422)

    const credential = await IntegrationCredential.where('team_id', teamId).where('provider', 'google_business').first()
    const secret = String(credential?.encryptedValue || '').trim()
    if (!secret)
      return response.json({ error: 'Connect Google Business on the Integrations page before replying.' }, 422)
    if (isGooglePlacesApiKey(secret))
      return response.json({ error: 'Posting replies requires Sign in with Google rather than a Google Places API key.' }, 422)

    try {
      const accessToken = await googleAccessToken(secret)
      const reply = await replyToGoogleReview(accessToken, reviewName, comment)
      await ReputationMention.forceUpdate(mention.id, {
        status: 'responded',
        respondedAt: reply.updateTime,
        respondedBy: Number(user.id),
        raw: mergeReplyIntoRaw(mention.raw, reply),
      })
      await AuditEvent.forceCreate({
        team_id: teamId,
        user_id: Number(user.id),
        action: 'reputation_mention.replied',
        subjectType: 'ReputationMention',
        subjectId: String(mention.id),
        metadata: JSON.stringify({ platform: 'google_business' }),
        occurredAt: reply.updateTime,
      })
      const updated = await ReputationMention.where('id', mention.id).where('team_id', teamId).first()
      return response.json({ data: updated, reply })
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
