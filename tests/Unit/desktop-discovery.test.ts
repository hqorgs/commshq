import { afterEach, describe, expect, it } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createNativeDesktopAgentHandler } from '../../app/Desktop/local-discovery'

const dirs: string[] = []
afterEach(() => {
  while (dirs.length > 0)
    rmSync(dirs.pop()!, { recursive: true, force: true })
})

function agent() {
  const root = mkdtempSync(join(tmpdir(), 'commshq-discovery-'))
  dirs.push(root)
  mkdirSync(join(root, 'shop'))
  writeFileSync(join(root, 'shop', 'package.json'), '{}')
  writeFileSync(join(root, 'shop', '.env'), 'COMMSHQ_READ_KEY=chq_read_found\n')
  const handle = createNativeDesktopAgentHandler({ service: 'commshq', defaultUrl: 'https://commshq.org', defaultName: 'CommsHQ', urlKeys: [], readKeyKeys: ['COMMSHQ_NOT_IN_THIS_PROCESS', 'COMMSHQ_READ_KEY'] }, { dataDir: join(root, 'data'), stacksRegistryPath: join(root, 'none.json') })
  const call = (path: string, init: RequestInit = {}, host = '127.0.0.1:47902'): Promise<Response> => Promise.resolve(handle(new Request(`http://${host}${path}`, init)) as Promise<Response>)
  const settings = (body: object): Promise<Response> => call('/__desktop/settings', { method: 'POST', body: JSON.stringify(body) })
  return { root, call, settings }
}

describe('the native local agent', () => {
  it('answers the app and nobody else', async () => {
    const { call } = agent()
    expect((await call('/__desktop/settings')).status).toBe(200)
    expect((await call('/__desktop/settings', { headers: { origin: 'http://127.0.0.1:47902' } })).status).toBe(200)
    expect((await call('/__desktop/settings', { headers: { origin: 'https://evil.test' } })).status).toBe(403)
    expect((await call('/__desktop/settings', { headers: { origin: 'http://127.0.0.1:3000' } })).status).toBe(403)
    expect((await call('/__desktop/settings', { headers: { origin: 'null' } })).status).toBe(403)
    expect((await call('/__desktop/settings', { headers: { 'sec-fetch-site': 'cross-site' } })).status).toBe(403)
    expect((await call('/__desktop/local-projects', {}, 'rebound.evil.test:47902')).status).toBe(403)
  })

  it('does not scan when discovery is turned off, until asked to', async () => {
    const { root, call, settings } = agent()
    const found = async (res: Promise<Response>): Promise<string[]> => {
      const body = await (await res).json() as any
      return (body.snapshot ?? body).profiles.map((p: any) => p.readKey)
    }
    expect(await found(settings({ scanRoots: [root], autoScan: true }))).toContain('chq_read_found')
    expect(await found(settings({ autoScan: false }))).not.toContain('chq_read_found')
    expect(await found(call('/__desktop/local-projects'))).not.toContain('chq_read_found')
    expect(await found(call('/__desktop/local-projects/rescan', { method: 'POST' }))).toContain('chq_read_found')
  })
})
