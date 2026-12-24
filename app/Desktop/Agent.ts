import type { WebviewAgentModule } from '@stacksjs/desktop-build'
import type { DeepLinkIntent } from './profiles'
import process from 'node:process'
import { createProfileManager, maskKey, normalizeHost, parseDeepLink } from './profiles'

export interface CommsHqDesktopAgentOptions {
  dataDir: string
  env?: Record<string, string | undefined>
  fetcher?: typeof fetch
  stacksRegistryPath?: string
}

const DEFAULT_URL = 'https://commshq.org'

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
    },
  })
}

export function createCommsHqDesktopAgent(options: CommsHqDesktopAgentOptions) {
  const fetcher = options.fetcher ?? globalThis.fetch
  const profiles = createProfileManager({
    service: 'commshq',
    defaultUrl: DEFAULT_URL,
    dataDir: options.dataDir,
    env: options.env ?? process.env,
    envMapping: { urlKey: 'COMMSHQ_URL', readKeyKey: 'COMMSHQ_READ_KEY', defaultName: 'CommsHQ' },
    stacksRegistryPath: options.stacksRegistryPath,
  })
  let pendingIntent: DeepLinkIntent | null = null

  function applyDeepLink(url: string | undefined): void {
    const intent = parseDeepLink(url)
    if (!intent)
      return
    if (intent.profileId)
      profiles.selectProfile(intent.profileId)
    pendingIntent = intent
  }

  async function apiGet(host: string, path: string, readKey: string): Promise<{ status: number, ok: boolean, body: any }> {
    const res = await fetcher(`${host}${path}`, {
      headers: {
        Authorization: `Bearer ${readKey}`,
        Accept: 'application/json',
      },
    })
    const body = await res.json().catch(() => null)
    return { status: res.status, ok: res.ok, body }
  }

  async function handle(request: Request): Promise<Response | undefined> {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/__desktop/'))
      return undefined

    if (request.method === 'GET' && url.pathname === '/__desktop/intent') {
      const intent = pendingIntent
      pendingIntent = null
      return json({ intent })
    }

    if (request.method === 'GET' && url.pathname === '/__desktop/state') {
      const active = profiles.activeProfile()
      const list = profiles.summaries()
      return json({
        connected: Boolean(active),
        url: active?.url ?? DEFAULT_URL,
        appName: active?.name ?? 'CommsHQ',
        keyHint: active ? maskKey(active.readKey) : '',
        activeProfileId: list.activeId,
        profiles: list.profiles,
      })
    }

    if (request.method === 'POST' && url.pathname === '/__desktop/profiles/select') {
      const payload = await request.json().catch(() => null) as { id?: string } | null
      if (!payload?.id)
        return json({ error: 'Profile id is required.' }, 400)
      const selected = profiles.selectProfile(payload.id)
      if (!selected)
        return json({ error: 'Profile not found.' }, 404)
      return json({ ok: true, activeProfileId: selected.id, profiles: profiles.summaries().profiles })
    }

    if (request.method === 'POST' && url.pathname === '/__desktop/config') {
      const payload = await request.json().catch(() => null) as { url?: string, readKey?: string, appName?: string, name?: string } | null
      let host: string
      try {
        host = normalizeHost(payload?.url, DEFAULT_URL)
      }
      catch (err) {
        return json({ error: err instanceof Error ? err.message : 'Invalid CommsHQ URL.' }, 400)
      }
      const readKey = String(payload?.readKey ?? '').trim()
      if (!readKey)
        return json({ error: 'Read key is required.' }, 400)

      const check = await apiGet(host, '/api/v1/usage', readKey).catch((err: unknown) => ({
        status: 0,
        ok: false,
        body: { error: err instanceof Error ? err.message : 'Could not reach CommsHQ.' },
      }))
      if (!check.ok) {
        const message = check.status === 401
          ? 'CommsHQ rejected that read key. Paste a read key starting with chq_read_.'
          : (check.body?.error || `Could not verify CommsHQ key (HTTP ${check.status || 'network'}).`)
        return json({ error: message }, check.status === 401 ? 401 : 502)
      }

      const saved = profiles.saveProfile({
        url: host,
        readKey,
        name: payload?.name?.trim() || payload?.appName?.trim() || 'CommsHQ',
      })
      return json({ ok: true, connected: true, url: saved.url, keyHint: maskKey(saved.readKey), activeProfileId: saved.id, profiles: profiles.summaries().profiles })
    }

    if (request.method === 'DELETE' && (url.pathname === '/__desktop/config' || url.pathname === '/__desktop/profiles')) {
      profiles.removeProfile(url.searchParams.get('id') || undefined)
      const list = profiles.summaries()
      return json({ ok: true, connected: Boolean(profiles.activeProfile()), activeProfileId: list.activeId, profiles: list.profiles })
    }

    if (request.method === 'POST' && url.pathname === '/__desktop/connect/start') {
      const payload = await request.json().catch(() => ({})) as { url?: string, app?: string }
      let host: string
      try {
        host = normalizeHost(payload.url, DEFAULT_URL)
      }
      catch (err) {
        return json({ error: err instanceof Error ? err.message : 'Invalid URL.' }, 400)
      }
      try {
        const res = await fetcher(`${host}/api/cli/connect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ app: payload.app || 'CommsHQ Desktop' }),
        })
        const body = await res.json().catch(() => null) as any
        if (!res.ok || !body?.code)
          return json({ error: body?.error || `Connect request failed (HTTP ${res.status}).` }, 502)
        return json({
          host,
          code: String(body.code),
          approveUrl: String(body.approveUrl),
          confirmCode: String(body.confirmCode ?? ''),
        })
      }
      catch (err) {
        return json({ error: err instanceof Error ? err.message : 'Could not reach CommsHQ.' }, 502)
      }
    }

    if (request.method === 'GET' && url.pathname === '/__desktop/connect/poll') {
      const code = url.searchParams.get('code') ?? ''
      let host: string
      try {
        host = normalizeHost(url.searchParams.get('url'), DEFAULT_URL)
      }
      catch {
        return json({ error: 'Invalid host URL.' }, 400)
      }
      if (!code)
        return json({ error: 'Missing connect code.' }, 400)

      try {
        const res = await fetcher(`${host}/api/cli/connect/${encodeURIComponent(code)}`, {
          headers: { Accept: 'application/json' },
        })
        const body = await res.json().catch(() => null) as any
        if (res.status === 200 && body?.readKey) {
          const saved = profiles.saveProfile({
            url: host,
            readKey: String(body.readKey),
            name: body.project?.name ? String(body.project.name) : 'CommsHQ',
          })
          return json({ status: 'approved', appName: saved.name, activeProfileId: saved.id })
        }
        if (res.status === 202 || body?.status === 'pending')
          return json({ status: 'pending' })
        return json({ status: 'expired', error: body?.error || 'Connection request expired.' })
      }
      catch (err) {
        return json({ status: 'error', error: err instanceof Error ? err.message : 'Network error.' }, 502)
      }
    }

    if (request.method === 'GET' && url.pathname === '/__desktop/overview') {
      const conn = profiles.activeProfile()
      const list = profiles.summaries()
      if (!conn)
        return json({ connected: false, activeProfileId: null, profiles: list.profiles })

      try {
        const [usageRes, summaryRes] = await Promise.all([
          apiGet(conn.url, '/api/v1/usage', conn.readKey),
          apiGet(conn.url, '/api/v1/summary', conn.readKey),
        ])

        if (usageRes.status === 401)
          return json({ connected: true, authError: true, activeProfileId: conn.id, profiles: list.profiles, error: 'CommsHQ read key is invalid or revoked.' }, 401)

        // Only a server that has no summary at all is shown without one. Any other
        // failure is reported: figures that could not be read are not zeros.
        const failed = !usageRes.ok ? usageRes : (!summaryRes.ok && summaryRes.status !== 404 ? summaryRes : null)
        if (failed) {
          return json({
            connected: true,
            url: conn.url,
            appName: conn.name,
            activeProfileId: conn.id,
            profiles: list.profiles,
            error: `CommsHQ could not answer (HTTP ${failed.status}).`,
          }, 502)
        }

        const usage = Array.isArray(usageRes.body) ? usageRes.body : (usageRes.body?.meters ?? [])
        const summarySupported = summaryRes.ok && typeof summaryRes.body?.sent === 'number'
        const summary = summarySupported
          ? summaryRes.body
          : {
              workspace: null,
              sent: 0,
              delivered: 0,
              bounced: 0,
              suppressed: 0,
              contacts: 0,
              activeContacts: 0,
              deliveryRate: null,
              bounceRate: null,
              domains: [],
              recentSends: [],
              timeseries: [],
            }

        return json({
          connected: true,
          url: conn.url,
          appName: conn.name,
          keyHint: maskKey(conn.readKey),
          activeProfileId: conn.id,
          profiles: list.profiles,
          fetchedAt: new Date().toISOString(),
          summarySupported,
          usage,
          summary,
        })
      }
      catch (err) {
        return json({
          connected: true,
          activeProfileId: conn.id,
          profiles: list.profiles,
          error: err instanceof Error ? err.message : 'Could not fetch CommsHQ data.',
        }, 502)
      }
    }

    return json({ error: 'not_found' }, 404)
  }

  return { handle, applyDeepLink, profiles }
}

let agent: ReturnType<typeof createCommsHqDesktopAgent> | undefined

export default {
  async start({ dataDir, launch }) {
    agent = createCommsHqDesktopAgent({ dataDir })
    agent.applyDeepLink(launch?.url)
  },

  async secondInstance({ url }) {
    agent?.applyDeepLink(url)
  },

  async fetch(request) {
    return agent ? agent.handle(request) : undefined
  },

  async stop() {
    agent = undefined
  },
} satisfies WebviewAgentModule
