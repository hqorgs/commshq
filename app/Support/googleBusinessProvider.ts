import type { FetchMentionsInput, FetchMentionsResult, NormalizedMention, ReputationProvider } from './reputationProviderTypes'
import { googleAccessToken } from './googleBusinessAuth'
import { ProviderRequestError, readJson, retryableStatus } from './reputationProviderTypes'

const GBP_REVIEWS_ENDPOINT = 'https://mybusiness.googleapis.com/v4'
const GBP_ACCOUNTS_ENDPOINT = 'https://mybusinessaccountmanagement.googleapis.com/v1'
const GBP_LOCATIONS_ENDPOINT = 'https://mybusinessbusinessinformation.googleapis.com/v1'
const PLACES_ENDPOINT = 'https://places.googleapis.com/v1/places'
const PLACES_FIELD_MASK = 'id,displayName,googleMapsUri,rating,userRatingCount,reviews'

const BUSINESS_PROFILE_RESOURCE_RE = /^accounts\/[^/]+\/locations\/[^/]+$/i
const BUSINESS_REVIEW_RESOURCE_RE = /^accounts\/[^/]+\/locations\/[^/]+\/reviews\/[^/]+$/i
const PLACES_API_KEY_RE = /^(?:AIza[0-9A-Za-z_-]{20,}|places:[0-9A-Za-z_-]{8,})$/

/** Google returns the star rating as a word rather than a number on Business Profile v4. */
const STAR_RATINGS: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
}

export interface GoogleBusinessLocation {
  resourceName: string
  title: string
  address: string
  placeId: string | null
  mapsUri: string | null
}

export interface GoogleReviewReplyResult {
  comment: string
  updateTime: string
}

/** True when a stored credential is a Google Places API key rather than an OAuth refresh token. */
export function isGooglePlacesApiKey(secret: string): boolean {
  return PLACES_API_KEY_RE.test(secret.trim())
}

/** Strip an optional explicit `places:` prefix from a Google Places API key. */
export function unwrapGooglePlacesApiKey(secret: string): string {
  const trimmed = secret.trim()
  return trimmed.startsWith('places:') ? trimmed.slice('places:'.length) : trimmed
}

/** True when the monitored profile identifier addresses a Google Business Profile location resource. */
export function isBusinessProfileResource(externalId: string): boolean {
  return BUSINESS_PROFILE_RESOURCE_RE.test(externalId.trim().replace(/^\/+|\/+$/g, ''))
}

/** True when a resource name addresses one Google Business Profile review. */
export function isGoogleReviewResource(name: string): boolean {
  return BUSINESS_REVIEW_RESOURCE_RE.test(name.trim().replace(/^\/+|\/+$/g, ''))
}

/**
 * Resolve the Google Business Profile review resource name (`accounts/{a}/locations/{l}/reviews/{r}`)
 * needed to post or delete an owner reply. Returns null for Places API reviews, which are read-only.
 */
export function googleReviewResourceName(mention: { raw?: unknown, externalId?: unknown }, profileExternalId?: string | null): string | null {
  let parsed: Record<string, unknown> | null = null
  if (typeof mention.raw === 'string') {
    try {
      const candidate = JSON.parse(mention.raw)
      if (candidate && typeof candidate === 'object')
        parsed = candidate as Record<string, unknown>
    }
    catch {
      parsed = null
    }
  }
  else if (mention.raw && typeof mention.raw === 'object') {
    parsed = mention.raw as Record<string, unknown>
  }

  const rawName = String(parsed?.name || '').trim().replace(/^\/+|\/+$/g, '')
  if (isGoogleReviewResource(rawName))
    return rawName

  const profileResource = String(profileExternalId || '').trim().replace(/^\/+|\/+$/g, '')
  const reviewId = String(mention.externalId || '').trim()
  if (isBusinessProfileResource(profileResource) && reviewId && !reviewId.includes('/'))
    return `${profileResource}/reviews/${reviewId}`

  return null
}

async function fetchBusinessProfileMentions(resource: string, input: FetchMentionsInput): Promise<FetchMentionsResult> {
  if (isGooglePlacesApiKey(input.secret)) {
    throw new ProviderRequestError(
      'google_business',
      401,
      'Google Business Profile listings (accounts/.../locations/...) require Sign in with Google rather than a Places API key.',
      false,
    )
  }

  const url = new URL(`${GBP_REVIEWS_ENDPOINT}/${resource}/reviews`)
  url.searchParams.set('pageSize', String(Math.min(input.limit, 50)))
  url.searchParams.set('orderBy', 'updateTime desc')
  if (input.cursor) url.searchParams.set('pageToken', input.cursor)

  const response = await fetch(url, {
    headers: { authorization: `Bearer ${input.secret}`, accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  })
  const payload = await readJson(response, 'google_business')
  const reviews: any[] = Array.isArray(payload?.reviews) ? payload.reviews : []
  const sinceMs = input.since ? Date.parse(input.since) : null

  const mentions: NormalizedMention[] = []
  let reachedSince = false

  for (const review of reviews) {
    const externalId = String(review?.reviewId || '').trim()
    if (!externalId) continue

    const created = String(review?.createTime || review?.updateTime || '').trim()
    const postedAt = created ? new Date(created).toISOString() : new Date().toISOString()
    const updatedAt = review?.updateTime ? new Date(String(review.updateTime)).toISOString() : postedAt
    if (sinceMs !== null && Date.parse(updatedAt) < sinceMs) {
      // Newest change first, so the first older row means the rest are older
      // too. By when it changed, not when it was posted: an old review edited
      // today comes first and says nothing about the ones after it.
      reachedSince = true
      break
    }

    mentions.push({
      externalId,
      kind: 'review',
      authorName: review?.reviewer?.displayName ? String(review.reviewer.displayName) : null,
      authorHandle: null,
      body: String(review?.comment || ''),
      rating: STAR_RATINGS[String(review?.starRating || '')] ?? null,
      url: review?.name ? `https://business.google.com/reviews/${encodeURIComponent(String(review.name))}` : null,
      language: null,
      postedAt,
      updatedAt,
      repliedAt: review?.reviewReply?.comment ? new Date(String(review.reviewReply.updateTime || updatedAt)).toISOString() : null,
      raw: review as Record<string, unknown>,
    })
  }

  // Only keep paging while the page was fully consumed; once we hit the
  // `since` boundary there is nothing older worth requesting.
  const cursor = reachedSince ? null : (payload?.nextPageToken ? String(payload.nextPageToken) : null)
  return { mentions, cursor }
}

async function fetchPlacesMentions(resource: string, input: FetchMentionsInput): Promise<FetchMentionsResult> {
  const placeId = resource.replace(/^places\//i, '').trim()
  if (!placeId || placeId.includes('/')) {
    throw new ProviderRequestError(
      'google_business',
      400,
      'Google identifier must be accounts/{account}/locations/{location} or a Google Place ID.',
      false,
    )
  }

  const headers: Record<string, string> = {
    'accept': 'application/json',
    'X-Goog-FieldMask': PLACES_FIELD_MASK,
  }
  if (isGooglePlacesApiKey(input.secret))
    headers['X-Goog-Api-Key'] = unwrapGooglePlacesApiKey(input.secret)
  else
    headers.authorization = `Bearer ${input.secret}`

  const response = await fetch(`${PLACES_ENDPOINT}/${encodeURIComponent(placeId)}`, {
    headers,
    signal: AbortSignal.timeout(15_000),
  })
  const payload = await readJson(response, 'google_business')
  const reviews: any[] = Array.isArray(payload?.reviews) ? payload.reviews : []
  const sinceMs = input.since ? Date.parse(input.since) : null
  const placeUrl = payload?.googleMapsUri ? String(payload.googleMapsUri) : null

  const mentions: NormalizedMention[] = []
  for (const review of reviews) {
    const rawName = String(review?.name || '').trim()
    const externalId = rawName ? (rawName.split('/').pop() || rawName) : ''
    if (!externalId) continue

    const published = String(review?.publishTime || '').trim()
    const postedAt = published ? new Date(published).toISOString() : new Date().toISOString()
    if (sinceMs !== null && Date.parse(postedAt) < sinceMs)
      continue

    const ratingNumber = Number(review?.rating)
    const rating = Number.isInteger(ratingNumber) && ratingNumber >= 1 && ratingNumber <= 5 ? ratingNumber : null
    const textObj = review?.text && typeof review.text === 'object' ? review.text : review?.originalText
    const body = String(textObj?.text || '')
    const language = textObj?.languageCode ? String(textObj.languageCode).slice(0, 12) : null

    mentions.push({
      externalId,
      kind: 'review',
      authorName: review?.authorAttribution?.displayName ? String(review.authorAttribution.displayName) : null,
      authorHandle: review?.authorAttribution?.uri ? String(review.authorAttribution.uri).slice(0, 160) : null,
      body,
      rating,
      url: review?.googleMapsUri ? String(review.googleMapsUri) : placeUrl,
      language,
      postedAt,
      updatedAt: postedAt,
      repliedAt: null,
      raw: review as Record<string, unknown>,
    })
  }

  mentions.sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt))
  return { mentions: mentions.slice(0, input.limit), cursor: null }
}

/**
 * Post or update the business owner's public reply to a Google Business Profile review.
 *
 * @see https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/updateReply
 */
export async function replyToGoogleReview(accessToken: string, reviewName: string, comment: string): Promise<GoogleReviewReplyResult> {
  const resource = reviewName.trim().replace(/^\/+|\/+$/g, '')
  if (!isGoogleReviewResource(resource))
    throw new ProviderRequestError('google_business', 400, 'Review resource name must be accounts/{account}/locations/{location}/reviews/{review}.', false)

  const trimmed = comment.trim()
  if (!trimmed || trimmed.length > 4096)
    throw new ProviderRequestError('google_business', 422, 'Reply text must be between 1 and 4096 characters.', false)

  const response = await fetch(`${GBP_REVIEWS_ENDPOINT}/${resource}/reply`, {
    method: 'PUT',
    headers: {
      'authorization': `Bearer ${accessToken}`,
      'content-type': 'application/json',
      'accept': 'application/json',
    },
    body: JSON.stringify({ comment: trimmed }),
    signal: AbortSignal.timeout(15_000),
  })
  const payload = await readJson(response, 'google_business')
  return {
    comment: String(payload?.comment || trimmed),
    updateTime: payload?.updateTime ? new Date(String(payload.updateTime)).toISOString() : new Date().toISOString(),
  }
}

/**
 * Remove the business owner's public reply from a Google Business Profile review.
 *
 * @see https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/deleteReply
 */
export async function deleteGoogleReviewReply(accessToken: string, reviewName: string): Promise<void> {
  const resource = reviewName.trim().replace(/^\/+|\/+$/g, '')
  if (!isGoogleReviewResource(resource))
    throw new ProviderRequestError('google_business', 400, 'Review resource name must be accounts/{account}/locations/{location}/reviews/{review}.', false)

  const response = await fetch(`${GBP_REVIEWS_ENDPOINT}/${resource}/reply`, {
    method: 'DELETE',
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: 'application/json',
    },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new ProviderRequestError(
      'google_business',
      response.status,
      `google_business responded ${response.status}: ${text.slice(0, 300)}`,
      retryableStatus(response.status),
    )
  }
}

function formatStorefrontAddress(address: any): string {
  if (!address || typeof address !== 'object')
    return ''
  const parts = [
    ...(Array.isArray(address.addressLines) ? address.addressLines : []),
    address.locality,
    address.administrativeArea,
    address.regionCode,
  ].map(part => String(part || '').trim()).filter(Boolean)
  return parts.join(', ')
}

/**
 * List Google Business Profile locations accessible to the connected Google account,
 * normalized to the `accounts/{account}/locations/{location}` identifier the reviews API expects.
 */
export async function listGoogleBusinessLocations(accessToken: string): Promise<GoogleBusinessLocation[]> {
  const headers = { authorization: `Bearer ${accessToken}`, accept: 'application/json' }
  const accountsRes = await fetch(`${GBP_ACCOUNTS_ENDPOINT}/accounts?pageSize=20`, {
    headers,
    signal: AbortSignal.timeout(15_000),
  })
  const accountsPayload = await readJson(accountsRes, 'google_business')
  const accounts: any[] = Array.isArray(accountsPayload?.accounts) ? accountsPayload.accounts : []

  const locations: GoogleBusinessLocation[] = []
  for (const account of accounts) {
    const accountName = String(account?.name || '').trim().replace(/^\/+|\/+$/g, '')
    if (!accountName.startsWith('accounts/'))
      continue
    const url = new URL(`${GBP_LOCATIONS_ENDPOINT}/${accountName}/locations`)
    url.searchParams.set('pageSize', '100')
    url.searchParams.set('readMask', 'name,title,storefrontAddress,metadata')

    const locRes = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) })
    const locPayload = await readJson(locRes, 'google_business')
    const rows: any[] = Array.isArray(locPayload?.locations) ? locPayload.locations : []

    for (const loc of rows) {
      const rawLocName = String(loc?.name || '').trim().replace(/^\/+|\/+$/g, '')
      if (!rawLocName) continue
      const resourceName = rawLocName.startsWith('accounts/') ? rawLocName : `${accountName}/${rawLocName}`
      if (!isBusinessProfileResource(resourceName)) continue
      locations.push({
        resourceName,
        title: String(loc?.title || resourceName),
        address: formatStorefrontAddress(loc?.storefrontAddress),
        placeId: loc?.metadata?.placeId ? String(loc.metadata.placeId) : null,
        mapsUri: loc?.metadata?.mapsUri ? String(loc.metadata.mapsUri) : null,
      })
    }
  }
  return locations
}

/**
 * Google review client supporting both:
 * 1. Google Business Profile OAuth (`accounts/{account}/locations/{location}`), with full
 *    paginated sync and direct owner replies.
 * 2. Google Places API (New) (`ChIJ...` or `places/{placeId}`), working immediately with a
 *    Google Places API key (`AIza...`) or an OAuth access token.
 *
 * @see https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list
 * @see https://developers.google.com/maps/documentation/places/web-service/place-details
 */
export function googleBusinessProvider(): ReputationProvider {
  return {
    platform: 'google_business',
    credentialProvider: 'google_business',
    credentialHint: 'Sign in with Google for accounts/{account}/locations/{location} listings and direct replies, or store a Google Places API key (AIza...) for Place IDs.',
    supportsApiKey: true,
    authorize: async (secret: string) => isGooglePlacesApiKey(secret) ? secret.trim() : googleAccessToken(secret),

    async fetchMentions(input: FetchMentionsInput): Promise<FetchMentionsResult> {
      const resource = input.externalId.trim().replace(/^\/+|\/+$/g, '')
      if (isBusinessProfileResource(resource))
        return fetchBusinessProfileMentions(resource, input)
      return fetchPlacesMentions(resource, input)
    },
  }
}
