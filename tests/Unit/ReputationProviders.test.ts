import { afterEach, describe, expect, it } from 'bun:test'
import {
  deleteGoogleReviewReply,
  googleBusinessProvider,
  googleReviewResourceName,
  isGooglePlacesApiKey,
  listGoogleBusinessLocations,
  replyToGoogleReview,
} from '../../app/Support/googleBusinessProvider'
import { isSupported, providerFor, supportedPlatforms } from '../../app/Support/reputationProviders'
import { ProviderRequestError } from '../../app/Support/reputationProviderTypes'
import { yelpProvider } from '../../app/Support/yelpProvider'

const realFetch = globalThis.fetch

interface Captured { url: string, headers: Record<string, string> }

/** Swap in a canned response and capture the request the provider actually made. */
function stubFetch(body: unknown, status = 200): Captured {
  const captured: Captured = { url: '', headers: {} }
  globalThis.fetch = (async (input: any, init: any) => {
    captured.url = String(input)
    captured.headers = Object.fromEntries(Object.entries((init?.headers || {}) as Record<string, string>))
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  }) as typeof fetch
  return captured
}

afterEach(() => {
  globalThis.fetch = realFetch
})

const baseInput = { externalId: 'biz-1', handle: null, cursor: null, since: null, limit: 50, secret: 'token-123' }

describe('yelp provider', () => {
  it('authenticates with the Fusion key and asks for the newest reviews', async () => {
    const captured = stubFetch({ reviews: [] })
    await yelpProvider().fetchMentions(baseInput)

    expect(captured.url).toContain('https://api.yelp.com/v3/businesses/biz-1/reviews')
    expect(captured.url).toContain('sort_by=newest')
    expect(captured.headers.authorization).toBe('Bearer token-123')
  })

  it('normalizes a review into a mention', async () => {
    stubFetch({
      reviews: [{
        id: 'review-1',
        rating: 2,
        text: 'Slow service and a cold meal.',
        time_created: '2026-03-01 18:22:04',
        url: 'https://www.yelp.com/biz/example?hrid=review-1',
        user: { id: 'user-9', name: 'Alex' },
      }],
    })

    const { mentions } = await yelpProvider().fetchMentions(baseInput)
    expect(mentions).toHaveLength(1)
    expect(mentions[0]).toMatchObject({
      externalId: 'review-1',
      kind: 'review',
      rating: 2,
      authorName: 'Alex',
      authorHandle: 'user-9',
    })
    // The space separated local timestamp is read as UTC.
    expect(mentions[0]?.postedAt).toBe('2026-03-01T18:22:04.000Z')
  })

  it('drops reviews older than the requested cutoff', async () => {
    stubFetch({
      reviews: [
        { id: 'new', rating: 5, text: 'Great', time_created: '2026-03-05 10:00:00' },
        { id: 'old', rating: 1, text: 'Bad', time_created: '2026-01-05 10:00:00' },
      ],
    })

    const { mentions } = await yelpProvider().fetchMentions({ ...baseInput, since: '2026-02-01T00:00:00.000Z' })
    expect(mentions.map(mention => mention.externalId)).toEqual(['new'])
  })

  it('skips reviews with no identifier rather than inventing one', async () => {
    stubFetch({ reviews: [{ rating: 4, text: 'No id here', time_created: '2026-03-05 10:00:00' }] })
    const { mentions } = await yelpProvider().fetchMentions(baseInput)
    expect(mentions).toHaveLength(0)
  })

  it('marks a rate limit as retryable and a bad key as not', async () => {
    stubFetch({ error: 'slow down' }, 429)
    await expect(yelpProvider().fetchMentions(baseInput)).rejects.toMatchObject({ retryable: true })

    stubFetch({ error: 'bad key' }, 401)
    await expect(yelpProvider().fetchMentions(baseInput)).rejects.toMatchObject({ retryable: false })
  })

  it('rejects a non-JSON body', async () => {
    stubFetch('<html>maintenance</html>')
    await expect(yelpProvider().fetchMentions(baseInput)).rejects.toBeInstanceOf(ProviderRequestError)
  })
})

describe('google business provider', () => {
  const input = { ...baseInput, externalId: 'accounts/12/locations/34' }

  it('addresses the location resource and sends the access token', async () => {
    const captured = stubFetch({ reviews: [] })
    await googleBusinessProvider().fetchMentions(input)

    expect(captured.url).toContain('https://mybusiness.googleapis.com/v4/accounts/12/locations/34/reviews')
    expect(captured.headers.authorization).toBe('Bearer token-123')
  })

  it('translates the word star rating into a number', async () => {
    stubFetch({
      reviews: [{
        reviewId: 'g-1',
        starRating: 'TWO',
        comment: 'Long wait at the counter.',
        createTime: '2026-03-02T09:00:00Z',
        reviewer: { displayName: 'Sam' },
      }],
    })

    const { mentions } = await googleBusinessProvider().fetchMentions(input)
    expect(mentions[0]).toMatchObject({ externalId: 'g-1', rating: 2, authorName: 'Sam' })
  })

  it('leaves the rating null when the value is unrecognized', async () => {
    stubFetch({ reviews: [{ reviewId: 'g-2', starRating: 'STAR_RATING_UNSPECIFIED', comment: 'Hmm', createTime: '2026-03-02T09:00:00Z' }] })
    const { mentions } = await googleBusinessProvider().fetchMentions(input)
    expect(mentions[0]?.rating).toBeNull()
  })

  it('carries the page token forward when a full page was consumed', async () => {
    stubFetch({ reviews: [{ reviewId: 'g-3', starRating: 'FIVE', comment: 'Good', createTime: '2026-03-02T09:00:00Z' }], nextPageToken: 'page-2' })
    const { cursor } = await googleBusinessProvider().fetchMentions(input)
    expect(cursor).toBe('page-2')
  })

  it('stops paging once results predate the cutoff', async () => {
    stubFetch({
      reviews: [
        { reviewId: 'g-new', starRating: 'FIVE', comment: 'Recent', createTime: '2026-03-05T09:00:00Z' },
        { reviewId: 'g-old', starRating: 'ONE', comment: 'Old', createTime: '2026-01-05T09:00:00Z' },
      ],
      nextPageToken: 'page-2',
    })

    const { mentions, cursor } = await googleBusinessProvider().fetchMentions({ ...input, since: '2026-02-01T00:00:00.000Z' })
    expect(mentions.map(mention => mention.externalId)).toEqual(['g-new'])
    expect(cursor).toBeNull()
  })

  it('fetches public reviews via Google Places API (New) for a Place ID with an API key', async () => {
    const apiKey = 'AIzaSyTestPlacesKey1234567890'
    const captured = stubFetch({
      id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
      googleMapsUri: 'https://maps.google.com/?cid=10281119596374313554',
      reviews: [
        {
          name: 'places/ChIJN1t_tDeuEmsRUsoyG83frY4/reviews/rev-new',
          rating: 5,
          text: { text: 'Fast espresso and warm staff.', languageCode: 'en' },
          authorAttribution: { displayName: 'Jordan', uri: 'https://www.google.com/maps/contrib/1' },
          publishTime: '2026-03-05T10:00:00Z',
        },
        {
          name: 'places/ChIJN1t_tDeuEmsRUsoyG83frY4/reviews/rev-old',
          rating: 1,
          text: { text: 'Closed early.', languageCode: 'en' },
          authorAttribution: { displayName: 'Pat' },
          publishTime: '2026-01-01T10:00:00Z',
        },
      ],
    })

    expect(isGooglePlacesApiKey(apiKey)).toBe(true)
    expect(await googleBusinessProvider().authorize?.(apiKey)).toBe(apiKey)

    const { mentions, cursor } = await googleBusinessProvider().fetchMentions({
      ...baseInput,
      externalId: 'places/ChIJN1t_tDeuEmsRUsoyG83frY4',
      secret: apiKey,
      since: '2026-02-01T00:00:00.000Z',
    })

    expect(captured.url).toBe('https://places.googleapis.com/v1/places/ChIJN1t_tDeuEmsRUsoyG83frY4')
    expect(captured.headers['X-Goog-Api-Key']).toBe(apiKey)
    expect(captured.headers['X-Goog-FieldMask']).toContain('reviews')
    expect(mentions).toHaveLength(1)
    expect(mentions[0]).toMatchObject({
      externalId: 'rev-new',
      rating: 5,
      authorName: 'Jordan',
      body: 'Fast espresso and warm staff.',
      language: 'en',
      url: 'https://maps.google.com/?cid=10281119596374313554',
    })
    expect(cursor).toBeNull()
  })

  it('posts and deletes replies on Google Business Profile reviews and lists locations', async () => {
    const requests: { url: string, method: string, body?: string }[] = []
    globalThis.fetch = (async (input: any, init: any) => {
      const url = String(input)
      requests.push({ url, method: init?.method || 'GET', body: init?.body })
      if (url.endsWith('/reply') && init?.method === 'PUT')
        return Response.json({ comment: 'Thanks for visiting!', updateTime: '2026-03-06T12:00:00Z' })
      if (url.endsWith('/reply') && init?.method === 'DELETE')
        return new Response(null, { status: 204 })
      if (url.includes('/v1/accounts?'))
        return Response.json({ accounts: [{ name: 'accounts/12' }] })
      if (url.includes('/v1/accounts/12/locations'))
        return Response.json({ locations: [{ name: 'locations/34', title: 'Harbor Cafe', storefrontAddress: { addressLines: ['100 Pier St'], locality: 'Portland', regionCode: 'US' }, metadata: { placeId: 'ChIJ123', mapsUri: 'https://maps.google.com/?cid=1' } }] })
      return new Response('{}', { status: 200 })
    }) as typeof fetch

    expect(googleReviewResourceName({ externalId: 'g-1', raw: '{}' }, 'accounts/12/locations/34')).toBe('accounts/12/locations/34/reviews/g-1')
    expect(googleReviewResourceName({ externalId: 'rev-1', raw: '{}' }, 'ChIJ123')).toBeNull()

    const reply = await replyToGoogleReview('token-123', 'accounts/12/locations/34/reviews/g-1', 'Thanks for visiting!')
    expect(reply).toEqual({ comment: 'Thanks for visiting!', updateTime: '2026-03-06T12:00:00.000Z' })

    await deleteGoogleReviewReply('token-123', 'accounts/12/locations/34/reviews/g-1')
    const locations = await listGoogleBusinessLocations('token-123')
    expect(locations).toEqual([{
      resourceName: 'accounts/12/locations/34',
      title: 'Harbor Cafe',
      address: '100 Pier St, Portland, US',
      placeId: 'ChIJ123',
      mapsUri: 'https://maps.google.com/?cid=1',
    }])
    expect(requests.map(req => req.method)).toEqual(['PUT', 'DELETE', 'GET', 'GET'])
  })
})

describe('provider registry', () => {
  it('resolves the platforms that have a client', () => {
    expect(providerFor('yelp')?.platform).toBe('yelp')
    expect(providerFor('google_business')?.platform).toBe('google_business')
    expect(supportedPlatforms().sort()).toEqual(['google_business', 'yelp'])
  })

  it('reports platforms without a client as unsupported instead of returning nothing', () => {
    expect(providerFor('instagram')).toBeNull()
    expect(isSupported('instagram')).toBe(false)
  })
})
