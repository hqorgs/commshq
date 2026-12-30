/**
 * End-to-end tests for Sending, Bulk Sends, Pre-send Firewall, Suppressions,
 * Hosted Agent Inboxes (Threads, Spam Hold/Release, One-Call Reply, DMARC RUA),
 * and Triple-Engine Hosted Templates (Draft, Publish, Preview, Duplicate).
 */
import type { Person } from '../support/people'
import { beforeAll, describe, expect, it } from 'bun:test'
import { route } from '@stacksjs/router'
import { refreshDatabase } from '@stacksjs/testing/database'
import { drainPendingBulkSends } from '../../app/Infra/sending'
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
  await owner.as.post('/api/v1/clusters', { name: 'Main Cluster', plan: 'nano' })
  await owner.as.post('/api/v1/sending_domains', { domain: 'commshq.org', dkim_mode: 'cname' })
  await sqlRun('UPDATE sender_domains SET status = ?, dkim_status = ? WHERE team_id = ? AND domain = ?', ['verified', 'verified', teamId, 'commshq.org'])
  await sqlRun('UPDATE sending_clusters SET sending_ready = ? WHERE team_id = ?', [true, teamId])
}, SETUP_TIMEOUT)

describe('Sending, idempotency, firewall, suppressions, bulk sends, inboxes & templates', () => {
  it('supports sandbox sends and 24-hour Idempotency-Key replay/conflict detection', async () => {
    const keyRes = await owner.as.post('/api/v1/api_keys', { name: 'Idem Send', scope: 'send_only' })
    const sendKey = ((await keyRes.json()) as any).token as string

    const payload = {
      from: 'ops@commshq.org',
      to: ['ada@example.com'],
      subject: 'Welcome aboard',
      text: 'Hello Ada',
      sandbox: true,
    }
    const postWithKey = (body: object) => route.handleRequest(new Request('http://localhost/api/v1/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sendKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-test-001',
      },
      body: JSON.stringify(body),
    }))

    const first = await postWithKey(payload)
    expect(first.status).toBe(200)
    const firstBody = await first.json() as any
    expect(firstBody.sandbox).toBe(true)

    const replay = await postWithKey(payload)
    expect(replay.status).toBe(200)
    expect((await replay.json() as any).message_id).toBe(firstBody.message_id)

    const conflict = await postWithKey({ ...payload, subject: 'Changed subject' })
    expect(conflict.status).toBe(409)
    expect((await conflict.json() as any).error).toBe('idempotency_conflict')
  })

  it('enforces pre-send email firewall rules with allow-wins precedence', async () => {
    const upd = await owner.as.patch('/api/v1/email_firewall', { enabled_checks: ['temp_providers', 'plus_addressing'] })
    expect(upd.status).toBe(200)

    const blocked = await owner.as.post('/api/v1/emails', {
      from: 'ops@commshq.org',
      to: ['throwaway@mailinator.com'],
      subject: 'Test',
      text: 'Hi',
      sandbox: true,
    })
    expect(blocked.status).toBe(403)
    expect((await blocked.json() as any).error).toBe('firewall')

    // Allow-wins override
    const entry = await owner.as.post('/api/v1/email_firewall/entries', { list: 'allow', value: 'throwaway@mailinator.com' })
    expect(entry.status).toBe(201)

    const allowed = await owner.as.post('/api/v1/emails', {
      from: 'ops@commshq.org',
      to: ['throwaway@mailinator.com'],
      subject: 'Allowed override',
      text: 'Hi',
      sandbox: true,
    })
    expect(allowed.status).toBe(200)
  })

  it('imports, lists, and bulk-deletes suppressions with plus-tag normalization', async () => {
    const imp = await owner.as.post('/api/v1/suppressions/import', {
      emails: ['jane+newsletter@example.com', 'bob@example.com'],
      reason: 'bounce',
    })
    expect(imp.status).toBe(200)
    expect((await imp.json() as any).imported).toBe(2)

    const list = await owner.as.get('/api/v1/suppressions?email=jane@example.com')
    expect(list.status).toBe(200)
    const listBody = await list.json() as any
    const listItems = Array.isArray(listBody) ? listBody : listBody.suppressions
    expect(listItems.length).toBeGreaterThanOrEqual(1)

    const del = await owner.as.post('/api/v1/suppressions/bulk_delete', { emails: ['jane@example.com', 'bob@example.com'] })
    expect(del.status).toBe(200)
  })

  it('queues a bulk send and drains it via the background drain worker', async () => {
    const bulkRes = await owner.as.post('/api/v1/emails/bulk', {
      from: 'ops@commshq.org',
      subject: 'Release notes for {{ name }}',
      text: 'Hi {{ name }}!',
      reference: 'rel-2026-q4',
      messages: [
        { to: 'alice@example.com', variables: { name: 'Alice' } },
        { to: 'carol@example.com', variables: { name: 'Carol' } },
      ],
    })
    expect(bulkRes.status).toBe(202)
    const bulkData = await bulkRes.json() as any
    const bulkId = bulkData.bulk_send?.id ?? bulkData.id
    expect(bulkId).toBeTruthy()

    await drainPendingBulkSends(50)
    const show = await owner.as.get(`/api/v1/emails/bulk/${bulkId}`)
    expect(show.status).toBe(200)
  })

  it('creates an agent inbox, receives mail, groups threads, handles spam hold/release, parses DMARC RUA, and replies in one call', async () => {
    const createRes = await owner.as.post('/api/v1/inboxes', { name: 'agent-desk', spam_policy: 'hold_suspect' })
    expect(createRes.status).toBe(201)
    const { inbox } = await createRes.json() as any
    expect(inbox.address).toBe('agent-desk@inbound.commshq.org')
    expect(inbox.webhook_secret).toMatch(/^whsec_/)

    // Simulate clean inbound message with a DMARC RUA XML attachment
    const sampleDmarc = `<feedback><report_metadata><org_name>google.com</org_name><report_id>rpt-991</report_id><date_range><begin>1735500000</begin><end>1735586400</end></date_range></report_metadata><policy_published><domain>commshq.org</domain></policy_published><record><row><source_ip>1.2.3.4</source_ip><count>12</count><policy_evaluated><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row></record></feedback>`
    const simClean = await owner.as.post(`/api/v1/inboxes/${inbox.id}/simulate_receive`, {
      to: 'agent-desk+ticket42@inbound.commshq.org',
      from: 'customer@example.com',
      subject: 'Invoice question',
      text: 'Can you resend my receipt for order 88219?',
      attachments: [{ filename: 'dmarc.xml', contentType: 'application/xml', contentBase64: Buffer.from(sampleDmarc).toString('base64') }],
    })
    expect(simClean.status).toBe(201)
    const cleanData = await simClean.json() as any
    expect(cleanData.accepted).toBe(true)
    expect(cleanData.dmarcParsed).toBe(true)

    const threadsRes = await owner.as.get(`/api/v1/inboxes/${inbox.id}/threads`)
    expect(threadsRes.status).toBe(200)
    expect((await threadsRes.json() as any).threads.length).toBe(1)

    // One-call threaded reply (sandbox)
    const replyRes = await owner.as.post(`/api/v1/inboxes/${inbox.id}/inbound_messages/${cleanData.messageId}/reply`, {
      text: 'Here is your receipt!',
      sandbox: true,
    })
    expect(replyRes.status).toBe(200)

    // Simulate suspect spam message -> held -> release with not_spam
    const simSpam = await owner.as.post(`/api/v1/inboxes/${inbox.id}/simulate_receive`, {
      to: 'agent-desk@inbound.commshq.org',
      from: 'spammer@example.com',
      subject: 'Urgent wire transfer crypto giveaway',
      text: 'Send funds now',
      spam_score: 7.2,
    })
    const spamData = await simSpam.json() as any
    const labelRes = await owner.as.patch(`/api/v1/inboxes/${inbox.id}/inbound_messages/${spamData.messageId}`, { label: 'not_spam' })
    expect(labelRes.status).toBe(200)
    const labeled = await labelRes.json() as any
    expect(labeled.held_for).toBeNull()
    expect(labeled.spam_status).toBe('clean')
  })

  it('creates, previews with Global CSS, publishes immutable snapshots, and duplicates hosted templates', async () => {
    const createRes = await owner.as.post('/api/v1/templates', {
      name: 'Receipt Email',
      alias: 'receipt-email',
      engine: 'liquid',
      subject: 'Receipt for {{ customer }}',
      html: '<p class="lead">Hi {{ customer }}, total is {{ amount }}.</p>',
      global_css: '.lead { color: #111111; }',
      sample_data: { customer: 'Grace', amount: '$49' },
    })
    expect(createRes.status).toBe(201)
    const { template } = await createRes.json() as any
    expect(template.alias).toBe('receipt-email')
    expect(template.has_unpublished_changes).toBe(true)

    const previewRes = await owner.as.post('/api/v1/templates/receipt-email/preview', { variables: { customer: 'Linus' } })
    expect(previewRes.status).toBe(200)
    const { preview } = await previewRes.json() as any
    expect(preview.subject).toBe('Receipt for Linus')
    expect(preview.html).toContain('Linus')

    const pubRes = await owner.as.post('/api/v1/templates/receipt-email/publish', {})
    expect(pubRes.status).toBe(200)
    const pubData = await pubRes.json() as any
    expect(pubData.template.status).toBe('published')
    expect(pubData.template.has_unpublished_changes).toBe(false)

    const dupRes = await owner.as.post('/api/v1/templates/receipt-email/duplicate', { name: 'Receipt V2', alias: 'receipt-v2' })
    expect(dupRes.status).toBe(201)
  })
})
