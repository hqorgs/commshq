/**
 * What the HQ connect and send-key actions (app/Actions/Hq) share: reading the
 * request, answering it, and finding the app behind a send key.
 */

import type { HqRequest } from '@stacksjs/hq/service'
import type { RequestInstance } from '@stacksjs/types'
import type { ConnectedApp } from './apps'
import { config } from '@stacksjs/config'
import { authenticateSendKey } from './apps'
import { bearerKey } from './keys'
import { rateLimit } from './limits'
import { fallbackAddress, lookupTxt, sqlAppStore } from './service'

export function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    // Codes and keys travel in these bodies: nothing may keep one.
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extraHeaders },
  })
}

/** What `hqRequest` reads, which an inline route's request and an action's both have. */
interface ParsedRequest {
  url: string
  method?: string
  headers: Headers
  params?: object
  jsonBody?: unknown
}

/** The JSON object a request carried, or an empty one: a body may be anything a caller sent. */
export function jsonObject(request: { jsonBody?: unknown }): Record<string, unknown> {
  const body = request.jsonBody
  return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {}
}

/**
 * The router has already read the body into `jsonBody`, so the stream the
 * package would call `json()` on is spent. Hand it what was parsed.
 */
export function hqRequest(request: ParsedRequest): HqRequest {
  return {
    url: String(request.url),
    method: request.method,
    headers: request.headers,
    params: request.params as Record<string, string | undefined> | undefined,
    json: async () => jsonObject(request),
  }
}

/** The signed-in user behind a request the auth middleware let through, or null. */
export async function userId(request: RequestInstance): Promise<number | null> {
  // The auth middleware leaves the user on the request, as the object on one
  // router version and behind a function on another.
  const slots = request as unknown as { _authenticatedUser?: unknown, user?: unknown }
  const slot = slots._authenticatedUser ?? slots.user
  const user = (typeof slot === 'function' ? await (slot as () => Promise<unknown>)().catch(() => null) : slot) as { id?: unknown } | null | undefined
  const id = Number(user?.id)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

/**
 * Is this request's `Origin` this site's? A cookie-authenticated POST whose
 * effect is worth forging refuses any other. A request with no `Origin` is
 * let through: that is what a server-to-server call looks like, and the
 * endpoint behind this still needs a session.
 */
export function sameOrigin(request: RequestInstance): boolean {
  const origin = request.headers.get('origin')
  if (!origin)
    return true
  try {
    const mine = new URL(/^https?:\/\//.test(String(config.app?.url)) ? String(config.app?.url) : `https://${config.app?.url}`).host.replace(/^www\./, '')
    return new URL(origin).host.replace(/^www\./, '') === mine
  }
  catch {
    return false
  }
}

const KEY_WINDOW_MS = 60_000

/** The app behind the request's send key, or the response that refuses it. */
export async function appFor(request: RequestInstance, scope: string, limit: number): Promise<ConnectedApp | Response> {
  const app = await authenticateSendKey(sqlAppStore, bearerKey(request.headers.get('authorization')))
  if (!app)
    return json({ error: 'unauthorized' }, 401)
  const window = rateLimit(`hq-${scope}:${app.id}`, limit, KEY_WINDOW_MS)
  if (!window.ok)
    return json({ error: 'Too many requests for this app. Try again shortly.' }, 429, { 'Retry-After': String(window.retryAfter) })
  return app
}

/** What registering and verifying a sending domain read. */
export const domainDeps = {
  store: sqlAppStore,
  lookupTxt,
  fallbackFrom: (app: ConnectedApp) => `${app.name} via CommsHQ <${fallbackAddress()}>`,
}
