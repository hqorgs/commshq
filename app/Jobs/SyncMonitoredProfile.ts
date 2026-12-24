import type { ReputationPlatform } from '../Support/reputationPlatforms'
import type { NormalizedMention } from '../Support/reputationProviders'
import { log } from '@stacksjs/logging'
import { isUniqueViolation } from '@stacksjs/orm'
import { Job } from '@stacksjs/queue'
import { credentialFor, ProviderNotConfiguredError, ProviderRequestError, providerFor } from '../Support/reputationProviders'
import { classifyMention } from '../Support/reputationSentiment'
import MonitoredProfile from '../Models/MonitoredProfile'
import ReputationMention from '../Models/ReputationMention'

interface SyncPayload {
  profileId: number
  teamId: number
}

/** How far back a first sync reaches when the profile has never seen a mention. */
const FIRST_SYNC_LOOKBACK_DAYS = 30
const PAGE_SIZE = 50
/** A first sync of a busy listing. Each page is one request, and a job may run two minutes. */
const MAX_PAGES = 20
/** Consecutive failures before the profile stops being polled and asks for attention. */
const FAILURE_LIMIT = 5

function minutesFromNow(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString()
}

/** Exponential backoff on repeated failure, capped so a recovered profile resumes promptly. */
function backoffMinutes(baseInterval: number, failures: number): number {
  return Math.min(baseInterval * 2 ** Math.min(failures, 4), 720)
}

interface MentionTarget { teamId: number, profileId: number, platform: ReputationPlatform, fetchedAt: string }

/** Store a mention, or bring the stored one up to date. True when it is new. */
async function saveMention(target: MentionTarget, mention: NormalizedMention): Promise<boolean> {
  const { sentiment, score } = classifyMention({ body: mention.body, rating: mention.rating })
  const content = {
    authorName: mention.authorName,
    authorHandle: mention.authorHandle,
    body: mention.body,
    rating: mention.rating,
    sentiment,
    sentimentScore: score,
    language: mention.language,
    url: mention.url,
    raw: JSON.stringify(mention.raw),
    fetchedAt: target.fetchedAt,
  }
  // Answered at the provider is answered: nobody here needs to do it again.
  const answered = mention.repliedAt ? { status: 'responded' as const, respondedAt: mention.repliedAt } : {}
  try {
    await ReputationMention.forceCreate({
      team_id: target.teamId,
      monitored_profile_id: target.profileId,
      platform: target.platform,
      kind: mention.kind,
      externalId: mention.externalId,
      postedAt: mention.postedAt,
      status: 'new',
      ...content,
      ...answered,
    })
    return true
  }
  catch (error) {
    // One row per mention of a profile, held by a unique index.
    if (!isUniqueViolation(error)) throw error
  }
  const existing = await ReputationMention.where('monitored_profile_id', target.profileId).where('externalId', mention.externalId).first()
  if (existing) {
    const open = existing.status === 'new' || existing.status === 'triaged'
    await ReputationMention.forceUpdate(existing.id, { ...content, ...(open ? answered : {}) })
  }
  return false
}

export default new Job({
  name: 'SyncMonitoredProfile',
  description: 'Fetches new reviews and comments for one monitored profile',
  queue: 'integrations',
  tries: 3,
  backoff: [30, 120, 600],

  async handle(input: SyncPayload) {
    const profile = await MonitoredProfile.where('id', input.profileId).where('team_id', input.teamId).first()
    if (!profile || profile.status === 'paused') return { skipped: true }

    const platform = String(profile.platform) as ReputationPlatform
    const provider = providerFor(platform)

    // An unsupported platform is a configuration fact, not a transient fault:
    // say so on the profile and stop polling rather than retrying forever.
    if (!provider) {
      await MonitoredProfile.forceUpdate(profile.id, {
        status: 'unconfigured',
        lastError: `No connector is available for ${platform}`,
        lastPolledAt: new Date().toISOString(),
        nextPollAt: null,
      })
      return { skipped: true, reason: 'unsupported_platform' }
    }

    let secret: string
    try {
      secret = await credentialFor(input.teamId, provider)
    }
    catch (error) {
      if (error instanceof ProviderNotConfiguredError) {
        await MonitoredProfile.forceUpdate(profile.id, {
          status: 'unconfigured',
          lastError: error.message,
          lastPolledAt: new Date().toISOString(),
          nextPollAt: null,
        })
        return { skipped: true, reason: 'not_configured' }
      }
      throw error
    }

    const since = profile.lastMentionAt
      ? new Date(profile.lastMentionAt as string).toISOString()
      : new Date(Date.now() - FIRST_SYNC_LOOKBACK_DAYS * 86_400_000).toISOString()

    try {
      const authorized = provider.authorize ? await provider.authorize(secret) : secret
      const fetchedAt = new Date().toISOString()
      let stored = 0
      let fetched = 0
      let latest = profile.lastMentionAt ? new Date(profile.lastMentionAt as string).toISOString() : null
      let cursor: string | null = null

      // Every page of this sync now. A page token kept for the next poll would
      // start that one in the middle of the list, behind whatever is new.
      for (let page = 0; page < MAX_PAGES; page++) {
        const result = await provider.fetchMentions({
          externalId: String(profile.externalId),
          handle: profile.handle ? String(profile.handle) : null,
          cursor,
          since,
          limit: PAGE_SIZE,
          secret: authorized,
        })
        fetched += result.mentions.length
        for (const mention of result.mentions) {
          if (await saveMention({ teamId: input.teamId, profileId: Number(profile.id), platform, fetchedAt }, mention))
            stored++
          const changedAt = mention.updatedAt ?? mention.postedAt
          if (!latest || Date.parse(changedAt) > Date.parse(latest))
            latest = changedAt
        }
        cursor = result.cursor
        if (!cursor)
          break
      }

      await MonitoredProfile.forceUpdate(profile.id, {
        status: 'active',
        cursor: null,
        lastError: null,
        consecutiveFailures: 0,
        lastPolledAt: fetchedAt,
        lastMentionAt: latest,
        nextPollAt: minutesFromNow(Number(profile.pollIntervalMinutes) || 30),
      })

      return { stored, fetched }
    }
    catch (error) {
      const failures = Number(profile.consecutiveFailures || 0) + 1
      const message = error instanceof Error ? error.message : String(error)
      const permanent = error instanceof ProviderRequestError && !error.retryable

      await MonitoredProfile.forceUpdate(profile.id, {
        status: permanent || failures >= FAILURE_LIMIT ? 'error' : 'active',
        consecutiveFailures: failures,
        lastError: message.slice(0, 500),
        lastPolledAt: new Date().toISOString(),
        nextPollAt: permanent || failures >= FAILURE_LIMIT
          ? null
          : minutesFromNow(backoffMinutes(Number(profile.pollIntervalMinutes) || 30, failures)),
      })

      log.error(`[commshq:reputation] profile ${profile.id} sync failed: ${message}`)
      // A permanently broken profile is already parked; re-throwing would only
      // burn queue retries on a request that cannot succeed.
      if (permanent) return { failed: true, permanent: true }
      throw error
    }
  },
})
