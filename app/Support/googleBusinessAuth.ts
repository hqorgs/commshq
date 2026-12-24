import { createHmac, timingSafeEqual } from 'node:crypto'
import { config } from '@stacksjs/config'
import { publicUrl } from './publicUrl'
import { ProviderRequestError, retryableStatus } from './reputationProviderTypes'

/**
 * Connecting a Google Business account, and staying connected.
 *
 * Google's access tokens last an hour, so storing one gave a profile an hour of
 * reviews and then a 401. What is stored is the refresh token from Google's own
 * consent screen, which lasts until the owner withdraws it.
 */
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const CONSENT_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const SCOPE = 'https://www.googleapis.com/auth/business.manage'
export const GOOGLE_CALLBACK_PATH = '/api/v1/integrations/google/callback'

/** How long the consent screen may be left open. */
const STATE_MS = 10 * 60_000

interface GoogleClient { clientId: string, clientSecret: string }

/** Whether listings on Google can be connected and added here. */
export function googleReviewsOffered(): boolean {
  return (config.services as any)?.google?.reviews === true
}

/** This deployment's Google client, or null when it has none. */
export function googleClient(): GoogleClient | null {
  const { clientId = '', clientSecret = '' } = (config.services as any)?.google ?? {}
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

function sign(value: string): string {
  return createHmac('sha256', String(config.app.key || '')).update(`google-business:${value}`).digest('base64url')
}

/** Who asked to connect, signed, so an answer from Google can only finish what that person started. */
export function googleState(teamId: number, userId: number, now = Date.now()): string {
  const body = `${teamId}.${userId}.${now + STATE_MS}`
  return `${body}.${sign(body)}`
}

export function googleStateMatches(state: unknown, teamId: number, userId: number, now = Date.now()): boolean {
  const parts = String(state ?? '').split('.')
  if (parts.length !== 4)
    return false
  const body = parts.slice(0, 3).join('.')
  const given = Buffer.from(parts[3]!)
  const expected = Buffer.from(sign(body))
  return given.length === expected.length && timingSafeEqual(given, expected)
    && Number(parts[0]) === teamId && Number(parts[1]) === userId && Number(parts[2]) >= now
}

export function googleConsentUrl(client: GoogleClient, state: string): string {
  const url = new URL(CONSENT_URL)
  // `offline` with `consent` is what makes Google hand over a refresh token
  // every time, not only the first time an account connects.
  url.search = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: publicUrl(GOOGLE_CALLBACK_PATH),
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
  }).toString()
  return url.toString()
}

async function token(client: GoogleClient, fields: Record<string, string>): Promise<any> {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'accept': 'application/json' },
    body: new URLSearchParams({ client_id: client.clientId, client_secret: client.clientSecret, ...fields }).toString(),
    signal: AbortSignal.timeout(15_000),
  })
  const body = await response.json().catch(() => ({})) as any
  if (response.ok)
    return body
  // Withdrawn, expired or from another client: asking again cannot help.
  if (body?.error === 'invalid_grant')
    throw new ProviderRequestError('google_business', response.status, 'Google no longer accepts this connection. Connect the account again on the Integrations page.', false)
  throw new ProviderRequestError('google_business', response.status, `Google could not renew the connection (${body?.error || response.status}).`, retryableStatus(response.status))
}

/** The refresh token for a consent Google just gave. */
export async function googleRefreshToken(client: GoogleClient, code: string): Promise<string> {
  const body = await token(client, { grant_type: 'authorization_code', code, redirect_uri: publicUrl(GOOGLE_CALLBACK_PATH) })
  const refresh = String(body?.refresh_token || '')
  if (!refresh)
    throw new ProviderRequestError('google_business', 200, 'Google did not return a lasting connection.', false)
  return refresh
}

/** An access token for one sync, from the stored refresh token. */
export async function googleAccessToken(refresh: string): Promise<string> {
  const client = googleClient()
  if (!client)
    throw new ProviderRequestError('google_business', 0, 'Google sign-in is not set up on this server.', false)
  return String((await token(client, { grant_type: 'refresh_token', refresh_token: refresh })).access_token || '')
}
