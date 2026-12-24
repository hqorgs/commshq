import { afterEach, beforeEach, describe, expect, it } from 'bun:test'
import {
  activeProfile,
  CommsKeyRejectedError,
  fetchCommsDashboard,
  formatCount,
  loadProfiles,
  maskCommsKey,
  mergeDiscoveredProfiles,
  normalizeCommsHost,
  parseUsageMeters,
  pollBrowserConnect,
  removeProfile,
  selectProfile,
  startBrowserConnect,
  upsertProfile,
  verifyAndSaveKey,
} from '../../resources/native/comms-client'
import { refreshDelay, deliveryView, meterPercent, sectionOfLink } from '../../resources/native/desktop/dashboard-view'

const STORE = 'commshq.native.profiles.v1'
let plain: Record<string, string>
let keychain: Record<string, string>
let previous: unknown

/** The host's storage and Keychain. The Keychain is written asynchronously, as the real one is. */
beforeEach(() => {
  plain = {}
  keychain = {}
  previous = (globalThis as any).craft
  ;(globalThis as any).craft = {
    storage: { getSync: (key: string) => plain[key] ?? null, setSync: (key: string, value: string) => { plain[key] = value } },
    secureStorage: {
      getSync: (key: string) => keychain[key] ?? null,
      set: async (key: string, value: string) => { await Promise.resolve(); keychain[key] = value },
      remove: async (key: string) => { await Promise.resolve(); delete keychain[key] },
    },
  }
})

afterEach(() => {
  ;(globalThis as any).craft = previous
})

const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 5))
const summaryBody = {
  workspace: { id: '7', name: 'Acme' },
  sent: 420,
  delivered: 416,
  bounced: 4,
  suppressed: 1,
  contacts: 1200,
  activeContacts: 1180,
  deliveryRate: 99,
  bounceRate: 1,
  domains: [{ domain: 'commshq.org', status: 'verified' }],
  recentSends: [],
}
/** Answers by path, with a body or a status. */
function server(answers: Record<string, unknown>): typeof fetch {
  return (async (input: string | URL | Request) => {
    const answer = answers[new URL(String(input)).pathname]
    return typeof answer === 'number' ? Response.json({ error: 'no' }, { status: answer }) : Response.json(answer)
  }) as typeof fetch
}
const discovered = (profiles: object[], activeProfileId = ''): any => ({ profiles, activeProfileId, agentAvailable: true })

describe('CommsHQ native client', () => {
  it('normalizes hosts and masks keys', () => {
    expect(normalizeCommsHost('commshq.org')).toBe('https://commshq.org')
    expect(normalizeCommsHost('https://mail.example.com/path')).toBe('https://mail.example.com')
    expect(maskCommsKey('chq_read_1234567890abcd')).toBe('chq_read_1...abcd')
    expect(formatCount(1500)).toBe('1.5k')
  })

  it('reads the meters as the server sends them', () => {
    expect(parseUsageMeters([
      { meter: 'emails', used: 120, limit: 3000, period: 'month', state: 'ok' },
      { meter: 'custom_domains', used: 1, limit: null },
      { meter: 'sms', used: 0, limit: 0 },
    ])).toEqual([
      { label: 'Emails', used: 120, limit: 3000 },
      { label: 'Custom domains', used: 1, limit: null },
      { label: 'Text messages', used: 0, limit: 0 },
    ])
  })

  it('names a workspace after itself and reads its reports', async () => {
    const fetcher = server({ '/api/v1/usage': [{ meter: 'emails', used: 420, limit: 10000 }], '/api/v1/summary': summaryBody })
    const { profile } = await verifyAndSaveKey('https://commshq.org', 'chq_read_testkey12345', '', fetcher)
    expect(profile.name).toBe('Acme')
    const dash = await fetchCommsDashboard(profile, fetcher)
    expect(dash.summary.deliveryRate).toBe(99)
    expect(dash.usage[0]?.used).toBe(420)
  })

  it('reports a failed summary instead of zeros, and a rejected key as one', async () => {
    const profile = upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_a' })
    await expect(fetchCommsDashboard(profile, server({ '/api/v1/usage': [], '/api/v1/summary': 500 }))).rejects.toThrow('HTTP 500')
    await expect(fetchCommsDashboard(profile, server({ '/api/v1/usage': 401, '/api/v1/summary': 401 }))).rejects.toBeInstanceOf(CommsKeyRejectedError)
    const offline = (async () => { throw new TypeError('fetch failed') }) as unknown as typeof fetch
    await expect(fetchCommsDashboard(profile, offline)).rejects.toThrow('Could not reach commshq.org')
    const slow = (async () => { throw Object.assign(new Error('x'), { name: 'TimeoutError' }) }) as unknown as typeof fetch
    await expect(fetchCommsDashboard(profile, slow)).rejects.toThrow('took too long')
  })
})

describe('browser sign-in', () => {
  it('hands over the code the approval page asks for', async () => {
    const session = await startBrowserConnect('commshq.org', 'Mac', server({ '/api/cli/connect': { code: 'abc', confirmCode: '4821', approveUrl: 'https://commshq.org/cli/connect?code=abc' } }))
    expect(session.confirmCode).toBe('4821')
    await expect(startBrowserConnect('commshq.org', 'Mac', server({ '/api/cli/connect': { code: 'abc', approveUrl: 'https://x.test' } }))).rejects.toThrow()
  })

  it('waits through a server error, stops when the code is gone, and saves the approved key', async () => {
    const session = { host: 'https://commshq.org', code: 'abc', confirmCode: '1', approveUrl: '', expiresAt: Date.now() + 60_000 }
    const poll = (answer: unknown, extra = {}): Promise<any> => pollBrowserConnect({ ...session, ...extra }, server({ '/api/cli/connect/abc': answer, '/api/v1/summary': summaryBody }))
    expect((await poll({ status: 'pending' })).status).toBe('pending')
    expect((await poll(503)).status).toBe('pending')
    expect((await poll(503, { expiresAt: Date.now() - 1 })).status).toBe('expired')
    expect((await poll(404)).status).toBe('expired')
    expect((await poll(403)).status).toBe('expired')
    const approved = await poll({ readKey: 'chq_read_new', project: { id: '1', name: 'CommsHQ macOS' } })
    expect(approved.profile.name).toBe('Acme')
    expect(activeProfile()?.readKey).toBe('chq_read_new')
  })
})

describe('saved workspaces', () => {
  it('keeps keys in the Keychain and never in plain storage', async () => {
    const saved = upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_secret' })
    // Usable at once, before the Keychain has answered.
    expect(activeProfile()?.readKey).toBe('chq_read_secret')
    await settle()
    expect(Object.values(keychain)).toEqual(['chq_read_secret'])
    expect(JSON.stringify(plain)).not.toContain('chq_read_secret')
    removeProfile(saved.id)
    await settle()
    expect(keychain).toEqual({})
    expect(loadProfiles().profiles).toEqual([])
  })

  it('leaves no key behind for a workspace removed while it was being saved', async () => {
    removeProfile(upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_quick' }).id)
    await settle()
    expect(keychain).toEqual({})
  })

  it('moves keys an earlier version stored in plain text, and keeps them until they are moved', async () => {
    plain[STORE] = JSON.stringify({ activeId: 'old', profiles: [{ id: 'old', name: 'Old', url: 'https://commshq.org', readKey: 'chq_read_old', createdAt: '' }] })
    const set = (globalThis as any).craft.secureStorage.set
    ;(globalThis as any).craft.secureStorage.set = async () => { throw new Error('locked') }
    expect(loadProfiles().profiles[0]?.readKey).toBe('chq_read_old')
    await settle()
    selectProfile('old')
    expect(plain[STORE]).toContain('chq_read_old')
    ;(globalThis as any).craft.secureStorage.set = set
    loadProfiles()
    await settle()
    expect(plain[STORE]).not.toContain('chq_read_old')
    expect(loadProfiles().profiles[0]?.readKey).toBe('chq_read_old')
  })

  it('keeps two workspaces of one host apart, and replaces the key of one that signs in again', () => {
    const one = upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_1', workspace: { id: '1', name: 'Shop' } })
    const two = upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_2', workspace: { id: '2', name: 'Shop' } })
    expect(two.id).not.toBe(one.id)
    upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_1b', workspace: { id: '1', name: 'Shop' } })
    expect(loadProfiles().profiles.map(p => p.readKey)).toEqual(['chq_read_1b', 'chq_read_2'])
  })

  it('does not bring a removed workspace back, or lose one that is not discovered', () => {
    const saved = upsertProfile({ url: 'https://commshq.org', readKey: 'chq_read_mine' })
    const env = { id: 'commshq:x:app', name: 'App', url: 'https://commshq.org', readKey: 'chq_read_env', source: 'env' }
    const twin = { ...env, readKey: 'chq_read_twin' }
    expect(mergeDiscoveredProfiles(discovered([env, twin])).profiles.map(p => p.readKey)).toEqual(['chq_read_mine', 'chq_read_env', 'chq_read_twin'])
    expect(new Set(loadProfiles().profiles.map(p => p.id)).size).toBe(3)
    expect(loadProfiles().activeId).toBe(saved.id)
    removeProfile(saved.id)
    expect(mergeDiscoveredProfiles(discovered([env])).profiles.map(p => p.readKey)).toEqual(['chq_read_env'])
  })
})

describe('what the windows show', () => {
  const summary = { ...summaryBody } as any
  it('gives no delivery rate where there is none', () => {
    expect(deliveryView(null)).toEqual({ value: '-', label: 'NOT LOADED', percent: null })
    expect(deliveryView({ ...summary, deliveryRate: null }).label).toBe('NOTHING SENT YET')
    expect(deliveryView({ ...summary, deliveryRate: 99.8 }).value).toBe('99%')
    expect(deliveryView({ ...summary, deliveryRate: 82 }).label).toBe('CHECK BOUNCES')
  })
  it('fills a meter only against a limit, and backs off after failures', () => {
    expect([meterPercent({ used: 5, limit: null }), meterPercent({ used: 0, limit: 0 }), meterPercent({ used: 1, limit: 0 }), meterPercent({ used: 50, limit: 200 })]).toEqual([null, 0, 100, 25])
    expect([refreshDelay(60, 0), refreshDelay(60, 2), refreshDelay(60, 50), refreshDelay(3600, 5)]).toEqual([60, 240, 900, 3600])
  })
  it('reads links', () => {
    expect([sectionOfLink('commshq://domains'), sectionOfLink('commshq://open/sends?x=1'), sectionOfLink('commshq://nope'), sectionOfLink('https://sends')]).toEqual(['domains', 'sends', null, null])
  })
})
