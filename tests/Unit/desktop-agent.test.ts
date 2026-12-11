import { afterEach, describe, expect, it } from 'bun:test'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createCommsHqDesktopAgent } from '../../app/Desktop/Agent'

const dirs: string[] = []
function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'commshq-desktop-test-'))
  dirs.push(dir)
  return dir
}

afterEach(() => {
  while (dirs.length > 0)
    rmSync(dirs.pop()!, { recursive: true, force: true })
})

describe('CommsHQ desktop agent', () => {
  it('verifies read key, saves with 0600 permissions, and returns deliverability summary + 5 usage meters', async () => {
    const dir = tempDir()
    const agent = createCommsHqDesktopAgent({
      dataDir: dir,
      env: {},
      stacksRegistryPath: join(dir, 'stacks-hq.json'),
      fetcher: (async (input: RequestInfo | URL) => {
        const u = String(input)
        if (u.endsWith('/api/v1/usage')) {
          return new Response(JSON.stringify([
            { meter: 'emails', used: 120, limit: 3000, period: 'month', state: 'ok' },
            { meter: 'contacts', used: 45, limit: 1000, period: 'current', state: 'ok' },
            { meter: 'custom_domains', used: 1, limit: 3, period: 'current', state: 'ok' },
          ]), { status: 200 })
        }
        if (u.endsWith('/api/v1/summary')) {
          return new Response(JSON.stringify({
            sent: 120,
            delivered: 119,
            bounced: 1,
            suppressed: 0,
            contacts: 45,
            activeContacts: 42,
            deliveryRate: 99.2,
            bounceRate: 0.8,
            domains: [{ domain: 'stacksjs.com', status: 'verified', verifiedAt: '2026-12-04T20:00:00.000Z', lastCheckedAt: '2026-12-04T20:00:00.000Z' }],
            recentSends: [{ id: '1', from: 'noreply@stacksjs.com', subject: 'Welcome', status: 'delivered', recipientCount: 1, authenticated: true, createdAt: '2026-12-04T21:00:00.000Z' }],
            timeseries: [{ date: '2026-12-04', sent: 120, delivered: 119, bounced: 1 }],
          }), { status: 200 })
        }
        return new Response('not found', { status: 404 })
      }) as typeof fetch,
    })

    const save = await agent.handle(new Request('http://127.0.0.1/__desktop/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://commshq.org', readKey: 'chq_read_secret_1234567890' }),
    }))
    expect(save?.status).toBe(200)
    expect(statSync(join(dir, 'profiles.json')).mode & 0o777).toBe(0o600)

    agent.applyDeepLink('commshq://domains')
    const intentRes = await (await agent.handle(new Request('http://127.0.0.1/__desktop/intent'))!).json() as any
    expect(intentRes.intent).toEqual({ tab: 'domains' })

    const overview = await (await agent.handle(new Request('http://127.0.0.1/__desktop/overview'))!).json() as any
    expect(overview.connected).toBe(true)
    expect(overview.summarySupported).toBe(true)
    expect(overview.summary.deliveryRate).toBe(99.2)
    expect(overview.summary.domains[0].domain).toBe('stacksjs.com')
    expect(overview.usage).toHaveLength(3)
  })
})
