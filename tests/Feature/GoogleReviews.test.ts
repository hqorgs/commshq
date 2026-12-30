/** Connecting Google by signing in, and what a listing's reviews become: over HTTP and through the sync job, with Google's two endpoints stood in for. */
import type { Person } from '../support/people'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { config } from '@stacksjs/config'
import { refreshDatabase } from '@stacksjs/testing/database'
import SyncMonitoredProfile from '../../app/Jobs/SyncMonitoredProfile'
import IntegrationCredential from '../../app/Models/IntegrationCredential'
import { googleState, googleStateMatches } from '../../app/Support/googleBusinessAuth'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { insert, makeTeam, now, one, SETUP_TIMEOUT } from '../support/workspace'

const realFetch = globalThis.fetch
const services = config.services as any
const realGoogle = services.google
let teamId: number
let owner: Person
/** The pages Google has, newest change first, and what it was asked. */
let pages: any[][]
let asked: { url: string, auth: string, method?: string, body?: string }[]
let placesAsked: { url: string, apiKey?: string }[]
let placesReviews: any[]
let locationsData: any[]
let tokenAnswer: { status: number, body: object }
let tokenAsked: Record<string, string>[]

beforeAll(async () => {
  await refreshDatabase()
  services.google = { ...realGoogle, clientId: 'client', clientSecret: 'hush', reviews: true }
  globalThis.fetch = (async (input: any, init: any) => {
    const url = String(input)
    if (url.startsWith('https://oauth2.googleapis.com/token')) {
      tokenAsked.push(Object.fromEntries(new URLSearchParams(init.body)))
      return Response.json(tokenAnswer.body, { status: tokenAnswer.status })
    }
    if (url.startsWith('https://mybusinessaccountmanagement.googleapis.com/')) {
      return Response.json({ accounts: [{ name: 'accounts/1' }] })
    }
    if (url.startsWith('https://mybusinessbusinessinformation.googleapis.com/')) {
      return Response.json({ locations: locationsData })
    }
    if (url.startsWith('https://places.googleapis.com/v1/places/')) {
      placesAsked.push({ url, apiKey: init?.headers?.['X-Goog-Api-Key'] })
      return Response.json({ id: 'ChIJCafe123', googleMapsUri: 'https://maps.google.com/?cid=42', reviews: placesReviews })
    }
    if (url.startsWith('https://mybusiness.googleapis.com/')) {
      asked.push({ url, auth: init.headers.authorization, method: init?.method || 'GET', body: init?.body })
      if (url.endsWith('/reply') && init?.method === 'PUT') {
        const parsed = JSON.parse(String(init.body || '{}'))
        return Response.json({ comment: parsed.comment, updateTime: now() })
      }
      if (url.endsWith('/reply') && init?.method === 'DELETE')
        return new Response(null, { status: 204 })
      const page = Number(new URL(url).searchParams.get('pageToken') || 0)
      return Response.json({ reviews: pages[page] ?? [], nextPageToken: pages[page + 1] ? String(page + 1) : undefined })
    }
    return realFetch(input, init)
  }) as typeof fetch
}, SETUP_TIMEOUT)
afterAll(() => {
  globalThis.fetch = realFetch
  services.google = realGoogle
})
beforeEach(async () => {
  teamId = await makeTeam()
  owner = await person(teamId, 'owner')
  pages = [[]]
  asked = []
  placesAsked = []
  placesReviews = []
  locationsData = [{ name: 'locations/2', title: 'Harbor Cafe', storefrontAddress: { addressLines: ['10 Pier Rd'], locality: 'Seattle', regionCode: 'US' }, metadata: { placeId: 'ChIJCafe123', mapsUri: 'https://maps.google.com/?cid=42' } }]
  tokenAsked = []
  tokenAnswer = { status: 200, body: { access_token: 'short-lived', refresh_token: 'lasting-refresh-token' } }
})

const hour = 3_600_000
const review = (id: string, stars: string, postedAgo: number, more: object = {}) => ({ reviewId: id, starRating: stars, comment: `About ${id}`, createTime: now(-postedAgo * hour), updateTime: now(-postedAgo * hour), reviewer: { displayName: 'Ada' }, ...more })
const callback = (state: string, more = '&code=the-code') => owner.as.get(`/api/v1/integrations/google/callback?state=${encodeURIComponent(state)}${more}`)
const addProfile = async () => (await (await owner.as.post('/api/v1/monitored-profiles', { platform: 'google_business', displayName: 'Cafe', externalId: 'accounts/1/locations/2' })).json() as any).data
const sync = (profileId: number): Promise<any> => (SyncMonitoredProfile as any).handle({ profileId, teamId })
const mentions = () => sqlRun('SELECT external_id, status, rating, body FROM reputation_mentions WHERE team_id = ? ORDER BY external_id', [teamId])

async function connect(): Promise<void> {
  const { data } = await (await owner.as.post('/api/v1/integrations/google/connect', {})).json() as any
  await callback(new URL(data.url).searchParams.get('state')!)
}

describe('signing in with Google', () => {
  it('asks for a lasting connection and stores only that', async () => {
    const { data } = await (await owner.as.post('/api/v1/integrations/google/connect', {})).json() as any
    const consent = new URL(data.url)
    expect(consent.host).toBe('accounts.google.com')
    expect(Object.fromEntries(consent.searchParams)).toMatchObject({ client_id: 'client', access_type: 'offline', prompt: 'consent', scope: 'https://www.googleapis.com/auth/business.manage' })

    const back = await callback(consent.searchParams.get('state')!)
    expect(back.headers.get('location')).toBe('/dashboard/commshq/integrations?google=connected')
    expect(tokenAsked[0]).toMatchObject({ grant_type: 'authorization_code', code: 'the-code', redirect_uri: consent.searchParams.get('redirect_uri')! })
    const stored = await IntegrationCredential.where('team_id', teamId).where('provider', 'google_business').first()
    expect(stored?.encryptedValue).toBe('lasting-refresh-token')
  })

  it('finishes only what the signed-in person started, in this workspace', async () => {
    const other = await makeTeam()
    for (const state of [googleState(teamId, owner.id + 1), googleState(other, owner.id), googleState(teamId, owner.id, Date.now() - hour), 'made.up.state.x', ''])
      expect((await callback(state)).headers.get('location')).toEndWith('google=failed')
    expect((await callback(googleState(teamId, owner.id), '&error=access_denied')).headers.get('location')).toEndWith('google=cancelled')
    expect(tokenAsked).toHaveLength(0)
    expect(googleStateMatches(googleState(teamId, owner.id), teamId, owner.id)).toBe(true)
  })

  it('is for owners and admins, and says when the server has no Google client', async () => {
    expect((await (await person(teamId, 'member')).as.post('/api/v1/integrations/google/connect', {})).status).toBe(403)
    const working = services.google
    services.google = { ...working, clientId: '', clientSecret: '' }
    expect((await owner.as.post('/api/v1/integrations/google/connect', {})).status).toBe(503)
    services.google = working
  })

  it('is closed at every door while Google has not approved the app', async () => {
    const working = services.google
    services.google = { ...working, reviews: false }
    try {
      expect((await owner.as.post('/api/v1/integrations/google/connect', {})).status).toBe(503)
      expect((await callback(googleState(teamId, owner.id))).headers.get('location')).toEndWith('google=failed')
      expect(tokenAsked).toHaveLength(0)
      const refused = await owner.as.post('/api/v1/monitored-profiles', { platform: 'google_business', displayName: 'Cafe', externalId: 'accounts/1/locations/2' })
      expect(refused.status).toBe(422)
      expect((await refused.json() as any).supported).toEqual(['yelp'])
    }
    finally {
      services.google = working
    }
  })
})

describe('a listing', () => {
  it('is due as soon as it is added, and says when nothing is connected', async () => {
    const profile = await addProfile()
    expect(profile).toMatchObject({ status: 'active' })
    expect(await sync(profile.id)).toMatchObject({ reason: 'not_configured' })
    expect((await one('SELECT status FROM monitored_profiles WHERE id = ?', [profile.id])).status).toBe('unconfigured')
    await connect()
    expect(await one('SELECT status, last_error FROM monitored_profiles WHERE id = ?', [profile.id])).toEqual({ status: 'active', last_error: null })
  })

  it('has every page read, past an old review edited today, with a fresh token', async () => {
    await connect()
    const profile = await addProfile()
    pages = [
      [review('edited', 'ONE', 24 * 90, { updateTime: now(-1 * hour) }), review('new', 'TWO', 2)],
      [review('older', 'FIVE', 30), review('ancient', 'ONE', 24 * 60)],
      [review('never', 'ONE', 24 * 70)],
    ]
    expect(await sync(profile.id)).toMatchObject({ stored: 3 })
    expect((await mentions()).map(row => row.external_id)).toEqual(['edited', 'new', 'older'])
    expect(asked).toHaveLength(2)
    expect(asked[0]!.auth).toBe('Bearer short-lived')
    expect(tokenAsked.at(-1)).toMatchObject({ grant_type: 'refresh_token', refresh_token: 'lasting-refresh-token' })
  })

  it('keeps up with an edit and with a reply made at Google', async () => {
    await connect()
    const profile = await addProfile()
    pages = [[review('a', 'ONE', 3), review('b', 'ONE', 4)]]
    await sync(profile.id)
    await sqlRun('UPDATE reputation_mentions SET status = ? WHERE team_id = ? AND external_id = ?', ['ignored', teamId, 'b'])
    const reply = { reviewReply: { comment: 'Sorry!', updateTime: now() }, updateTime: now() }
    pages = [[review('a', 'FOUR', 3, { ...reply, comment: 'They fixed it' }), review('b', 'ONE', 4, reply), review('c', 'FIVE', 1, reply)]]
    expect(await sync(profile.id)).toMatchObject({ stored: 1 })
    expect(await mentions()).toEqual([
      { external_id: 'a', status: 'responded', rating: 4, body: 'They fixed it' },
      { external_id: 'b', status: 'ignored', rating: 1, body: 'About b' },
      { external_id: 'c', status: 'responded', rating: 5, body: 'About c' },
    ])
  })

  it('stops when Google withdraws access, and can be paused, retried and removed', async () => {
    await connect()
    const profile = await addProfile()
    pages = [[review('a', 'ONE', 3)]]
    await sync(profile.id)
    tokenAnswer = { status: 400, body: { error: 'invalid_grant' } }
    expect(await sync(profile.id)).toMatchObject({ permanent: true })
    expect((await one('SELECT status, last_error FROM monitored_profiles WHERE id = ?', [profile.id]))).toMatchObject({ status: 'error', last_error: expect.stringContaining('Connect the account again') })

    const path = `/api/v1/monitored-profiles/${profile.id}`
    expect((await (await owner.as.patch(path, { status: 'active' })).json() as any).data).toMatchObject({ status: 'active' })
    expect((await (await owner.as.patch(path, { status: 'paused' })).json() as any).data).toMatchObject({ status: 'paused' })
    expect(await sync(profile.id)).toEqual({ skipped: true })
    const stranger = await person(await makeTeam(), 'owner')
    expect((await stranger.as.delete(path)).status).toBe(404)
    expect((await owner.as.delete(path)).status).toBe(200)
    expect(await mentions()).toHaveLength(0)
  })

  it('discovers managed Google Business locations and posts and deletes replies directly on Google', async () => {
    await connect()

    const locRes = await owner.as.get('/api/v1/integrations/google/locations')
    expect(locRes.status).toBe(200)
    expect((await locRes.json() as any).data).toEqual([{
      resourceName: 'accounts/1/locations/2',
      title: 'Harbor Cafe',
      address: '10 Pier Rd, Seattle, US',
      placeId: 'ChIJCafe123',
      mapsUri: 'https://maps.google.com/?cid=42',
    }])

    const profile = await addProfile()
    pages = [[review('rep-1', 'TWO', 2, { name: 'accounts/1/locations/2/reviews/rep-1' })]]
    await sync(profile.id)

    const mention = await one('SELECT id, status FROM reputation_mentions WHERE team_id = ? AND external_id = ?', [teamId, 'rep-1'])
    expect(mention.status).toBe('new')

    const replyRes = await owner.as.post(`/api/v1/reputation-mentions/${mention.id}/reply`, { comment: 'Thank you for letting us know!' })
    expect(replyRes.status).toBe(200)
    const repliedBody = await replyRes.json() as any
    expect(repliedBody.reply.comment).toBe('Thank you for letting us know!')
    expect(repliedBody.data.status).toBe('responded')
    expect(asked.some(req => req.method === 'PUT' && req.url.endsWith('/accounts/1/locations/2/reviews/rep-1/reply'))).toBe(true)

    const delRes = await owner.as.delete(`/api/v1/reputation-mentions/${mention.id}/reply`)
    expect(delRes.status).toBe(200)
    expect((await delRes.json() as any).data.status).toBe('triaged')
    expect(asked.some(req => req.method === 'DELETE' && req.url.endsWith('/accounts/1/locations/2/reviews/rep-1/reply'))).toBe(true)
  })

  it('watches Google reviews immediately with a Places API key and Place ID without OAuth', async () => {
    const apiKey = 'AIzaSyTestPlacesKey1234567890'
    const storeRes = await owner.as.post('/api/v1/integration-credentials', { provider: 'google_business', value: apiKey })
    expect(storeRes.status).toBe(201)

    const profile = (await (await owner.as.post('/api/v1/monitored-profiles', {
      platform: 'google_business',
      displayName: 'Harbor Cafe',
      externalId: 'ChIJCafe123',
    })).json() as any).data

    placesReviews = [{
      name: 'places/ChIJCafe123/reviews/pl-1',
      rating: 4,
      text: { text: 'Great latte art.', languageCode: 'en' },
      authorAttribution: { displayName: 'Taylor' },
      publishTime: now(-2 * hour),
    }]

    expect(await sync(profile.id)).toMatchObject({ stored: 1, fetched: 1 })
    expect(placesAsked).toHaveLength(1)
    expect(placesAsked[0]).toEqual({ url: 'https://places.googleapis.com/v1/places/ChIJCafe123', apiKey })
    expect(tokenAsked).toHaveLength(0)
    expect(await mentions()).toEqual([{ external_id: 'pl-1', status: 'new', rating: 4, body: 'Great latte art.' }])

    // Places reviews are read-only, so attempting to post a direct reply explains why cleanly.
    const row = await one('SELECT id FROM reputation_mentions WHERE team_id = ? AND external_id = ?', [teamId, 'pl-1'])
    const replyRes = await owner.as.post(`/api/v1/reputation-mentions/${row.id}/reply`, { comment: 'Thanks!' })
    expect(replyRes.status).toBe(422)
  })
})

it('an alert another worker raised is not raised again, and the rule can still fire later', async () => {
  const { default: EvaluateReputationAlerts } = await import('../../app/Jobs/EvaluateReputationAlerts')
  const profile = await insert('monitored_profiles', { team_id: teamId, platform: 'yelp', kind: 'business_listing', display_name: 'Cafe', external_id: 'x', status: 'paused', poll_interval_minutes: 30, consecutive_failures: 0 })
  await insert('reputation_mentions', { team_id: teamId, monitored_profile_id: profile, platform: 'yelp', kind: 'review', external_id: 'm', body: 'Bad', sentiment: 'negative', sentiment_score: -50, status: 'new', raw: '{}', posted_at: now(-60_000), fetched_at: now() })
  const rule = await insert('reputation_alert_rules', { team_id: teamId, name: 'Any', metric: 'negative_mention_count', comparator: 'gte', threshold: 1, window_minutes: 60, minimum_sample_size: 1, platforms: '[]', severity: 'info', channels: '["database"]', cooldown_minutes: 15, status: 'active', next_evaluation_at: now(-1000) })
  const evaluate = async () => {
    await sqlRun('UPDATE reputation_alert_rules SET next_evaluation_at = ? WHERE id = ?', [now(-1000), rule])
    await (EvaluateReputationAlerts as any).handle()
    return Number((await one('SELECT COUNT(*) AS n FROM reputation_alerts WHERE team_id = ?', [teamId])).n)
  }
  expect(await evaluate()).toBe(1)
  // As if the worker died after raising it, before writing that down.
  await sqlRun('UPDATE reputation_alert_rules SET last_triggered_at = NULL WHERE id = ?', [rule])
  expect(await evaluate()).toBe(1)
  await sqlRun('UPDATE reputation_alert_rules SET last_triggered_at = ? WHERE id = ?', [now(-hour), rule])
  expect(await evaluate()).toBe(2)
})
