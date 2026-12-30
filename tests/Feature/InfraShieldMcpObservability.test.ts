/**
 * End-to-end tests for Network IPs & IP Pools, Outbound Webhooks, Message Events,
 * Recipient Lookup & Access Logs, 6-Dimension Analytics, Support Tickets,
 * CommsShield (challenge -> PoW -> mint -> single-use verify), Streamable HTTP MCP,
 * Agent Discovery endpoints, Public Abuse Reporting, and 1-Click Migration.
 */
import type { Person } from '../support/people'
import { createHash } from 'node:crypto'
import { beforeAll, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { makeTeam, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let owner: Person

beforeAll(async () => {
  await refreshDatabase()
  teamId = await makeTeam()
  await sqlRun('UPDATE teams SET kyc_status = ?, has_payment_method = ? WHERE id = ?', ['approved', true, teamId])
  owner = await person(teamId, 'owner')
}, SETUP_TIMEOUT)

describe('Network pools, webhooks, observability, CommsShield, MCP & discovery', () => {
  it('manages named IP pools, webhooks, events, recipient lookup, analytics, and support tickets', async () => {
    const poolRes = await owner.as.post('/api/v1/ip_pools', { name: 'transactional-core', classification: 'transactional' })
    expect(poolRes.status).toBe(201)
    const poolJson = await poolRes.json() as any
    const poolId = poolJson.id ?? poolJson.ip_pool?.id
    expect(poolId).toBeTruthy()

    const whRes = await owner.as.post('/api/v1/webhooks', { name: 'Main Events', url: 'https://example.com/webhooks/commshq', events: ['delivered', 'bounce'] })
    expect(whRes.status).toBe(201)
    const whData = await whRes.json() as any
    expect(whData.webhook.secret).toMatch(/^whsec_/)

    // Seed a bounce event directly to verify recipient lookup, events query, and analytics
    const now = new Date().toISOString()
    await sqlRun(
      `INSERT INTO message_events (uuid, team_id, event_type, recipient, sender, subject, mx_provider, bounce_classification, bounce_reason, smtp_code, enhanced_code, attempt, explanation, next_step, occurred_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), teamId, 'bounce', 'missing@example.com', 'ops@commshq.org', 'OTP code 482910', 'gmail', 'invalid_address', '550 5.1.1 User unknown', '550', '5.1.1', 1, 'Mailbox does not exist.', 'Ask for a valid email.', now, now, now],
    )

    const eventsRes = await owner.as.get('/api/v1/events?event_type=bounce')
    expect(eventsRes.status).toBe(200)
    expect((await eventsRes.json() as any).events.length).toBeGreaterThanOrEqual(1)

    const lookupRes = await owner.as.get('/api/v1/recipients?email=missing@example.com')
    expect(lookupRes.status).toBe(200)
    const lookup = await lookupRes.json() as any
    expect(lookup.recipient).toBe('missing@example.com')
    expect(lookup.recent_events.length).toBe(1)

    // Verify lookup was recorded in compliance access logs
    const logsRes = await owner.as.get('/api/v1/access_logs')
    expect(logsRes.status).toBe(200)
    expect((await logsRes.json() as any).access_logs.some((l: any) => l.action === 'recipient_lookup' && l.target === 'missing@example.com')).toBe(true)

    const analyticsRes = await owner.as.get('/api/v1/analytics?days=7&group_by=mx_provider&compare=true')
    expect(analyticsRes.status).toBe(200)
    const analytics = await analyticsRes.json() as any
    expect(analytics.totals.bounce).toBeGreaterThanOrEqual(1)
    expect(analytics.previous_totals).toBeTruthy()

    const ticketRes = await owner.as.post('/api/v1/support_tickets', { subject: 'DMARC alignment question', category: 'domains', body: 'Need help aligning SPF.' })
    expect(ticketRes.status).toBe(201)
    const ticketId = (await ticketRes.json() as any).ticket.id
    const replyRes = await owner.as.post(`/api/v1/support_tickets/${ticketId}/replies`, { body: 'Adding DNS screenshot.' })
    expect(replyRes.status).toBe(201)
  })

  it('runs the full CommsShield lifecycle: create site -> challenge -> PoW -> mint -> single-use verify -> reject replay', async () => {
    const siteRes = await owner.as.post('/api/v1/shield/sites', {
      name: 'Signup Protection',
      allowed_hostnames: ['app.example.com'],
      block_free_email: false,
    })
    expect(siteRes.status).toBe(201)
    const { site } = await siteRes.json() as any
    expect(site.public_key).toMatch(/^cs_pk_/)
    expect(site.secret_key).toMatch(/^cs_sk_/)

    const chalRes = await owner.as.post('/shield/v1/challenge', { public_key: site.public_key, hostname: 'app.example.com' })
    expect(chalRes.status).toBe(200)
    const { challenge } = await chalRes.json() as any

    // Solve adaptive SHA-256 PoW
    const prefix = '0'.repeat(challenge.difficulty)
    let solution = '0'
    for (let i = 0; i < 500_000; i++) {
      const h = createHash('sha256').update(`${challenge.nonce}:${i}`).digest('hex')
      if (h.startsWith(prefix)) { solution = String(i); break }
    }

    const mintRes = await owner.as.post('/shield/v1/mint', {
      public_key: site.public_key,
      challenge,
      solution,
      hostname: 'app.example.com',
      email: 'realuser@company.com',
    })
    expect(mintRes.status).toBe(200)
    const minted = await mintRes.json() as any
    expect(minted.passed).toBe(true)
    expect(minted.token).toMatch(/^cst_/)

    // First verify succeeds
    const verify1 = await owner.as.post('/shield/v1/verify', { token: minted.token, secret_key: site.secret_key })
    expect(verify1.status).toBe(200)
    expect((await verify1.json() as any).valid).toBe(true)

    // Replay verify MUST fail (single-use)
    const verify2 = await owner.as.post('/shield/v1/verify', { token: minted.token, secret_key: site.secret_key })
    expect(verify2.status).toBe(422)
    expect((await verify2.json() as any).error).toBe('invalid_token')

    // Wrong secret returns 401
    const badSec = await owner.as.post('/shield/v1/verify', { token: minted.token, secret_key: 'cs_sk_wrong' })
    expect(badSec.status).toBe(401)
    expect((await badSec.json() as any).error).toBe('invalid_secret')

    // Widget JS endpoint serves cleanly
    const jsRes = await owner.as.get('/shield.js')
    expect(jsRes.status).toBe(200)
    expect(await jsRes.text()).toContain('window.CommsShield')
  })

  it('serves Streamable HTTP /mcp with scoped tools, secret redaction, prompts, resources, and agent discovery endpoints', async () => {
    const initRes = await owner.as.post('/mcp', { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2026-07-28' } })
    expect(initRes.status).toBe(200)
    expect((await initRes.json() as any).result.protocolVersion).toBe('2026-07-28')

    const toolsRes = await owner.as.post('/mcp', { jsonrpc: '2.0', id: 2, method: 'tools/list' })
    expect(toolsRes.status).toBe(200)
    const tools = (await toolsRes.json() as any).result.tools
    expect(tools.length).toBeGreaterThanOrEqual(30)

    // Verify secret redaction when creating a webhook via MCP
    const callRes = await owner.as.post('/mcp', {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'manage_webhooks', arguments: { action: 'create', name: 'MCP Hook', url: 'https://example.com/mcp-hook' } },
    })
    expect(callRes.status).toBe(200)
    const callText = (await callRes.json() as any).result.content[0].text
    expect(callText).not.toContain('whsec_')

    const promptsRes = await owner.as.post('/mcp', { jsonrpc: '2.0', id: 4, method: 'prompts/list' })
    expect((await promptsRes.json() as any).result.prompts.length).toBe(5)

    const resourcesRes = await owner.as.post('/mcp', { jsonrpc: '2.0', id: 5, method: 'resources/read', params: { uri: 'commshq://dns-checklist' } })
    expect((await resourcesRes.json() as any).result.contents[0].text).toContain('DMARC')

    // Discovery surfaces
    const [card, catalog, llms, skill, auth, openapi] = await Promise.all([
      owner.as.get('/.well-known/mcp-server-card'),
      owner.as.get('/.well-known/api-catalog'),
      owner.as.get('/llms.txt'),
      owner.as.get('/skill.md'),
      owner.as.get('/auth.md'),
      owner.as.get('/openapi.json'),
    ])
    expect(card.status).toBe(200)
    expect(catalog.status).toBe(200)
    expect(await llms.text()).toContain('CommsHQ')
    expect(await skill.text()).toContain('reply_to_inbox_message')
    expect(await auth.text()).toContain('chq_send_')
    expect((await openapi.json() as any).openapi).toBe('3.1.0')
  })

  it('supports public abuse reporting and 1-click PostShiba migration', async () => {
    const abuseRes = await owner.as.post('/api/public/abuse', {
      reporter_email: 'reporter@example.com',
      sender_email: 'spam@bad.example',
      category: 'spam',
      details: 'Unsolicited bulk email.',
    })
    expect(abuseRes.status).toBe(201)

    const migRes = await owner.as.post('/api/v1/migrations', {
      provider: 'postshiba',
      domains: ['migrated.example.com'],
      templates: [{ name: 'Imported Welcome', alias: 'imported-welcome', subject: 'Welcome', html: '<p>Hi</p>' }],
      suppressions: ['oldbounce@example.com'],
    })
    expect(migRes.status).toBe(200)
    const { migration } = await migRes.json() as any
    expect(migration.domains.imported).toBe(1)
    expect(migration.templates.imported).toBe(1)
    expect(migration.suppressions.imported).toBe(1)
  })
})
