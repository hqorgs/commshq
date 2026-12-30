import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import process from 'node:process'
import { config } from '@stacksjs/config'
import { seal, unseal } from '../Hq/sealed'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, parseJsonField, recordAccessLog } from './auth'
import { findClusterRow, resolveTenantRow } from './clusters'
import { apiError, apiJson, validationErrors } from './errors'
import { classifyBounce, maskSupportPii } from './primitives'

/**
 * Observability, Outbound Delivery Webhooks (with 8-failure canary circuit breaker,
 * `/send_test`, and dead-letter `/replay`), Granular Message Events (structured
 * rule-group filtering + 2s timeout guard + classified bounces), Recipient Lookup,
 * 6-Dimension Delivery Analytics (with comparison + anomaly detection), Access Log,
 * and Support Tickets.
 */

const WEBHOOK_BACKOFF_MS = [60_000, 300_000, 1_800_000, 7_200_000, 21_600_000, 86_400_000] // ~35h total
const CANARY_THRESHOLD = 8
const CANARY_COOLDOWN_MS = 10 * 60_000

function appKey(): string {
  return String(config.app?.key || process.env.APP_KEY || 'commshq-dev-key')
}

function serializeWebhook(row: Record<string, unknown>, options: { includeSecret?: boolean, rawSecret?: string } = {}) {
  const out: Record<string, unknown> = {
    id: String(row.uuid),
    name: String(row.name),
    url: String(row.url ?? ''),
    events: parseJsonField<string[]>(row.events, []),
    format: String(row.format ?? 'sendgrid_event'),
    status: String(row.status ?? 'active'),
    health_status: String(row.health_status ?? 'idle'),
    cluster_id: row.cluster_uuid ? String(row.cluster_uuid) : null,
    tenant_id: row.tenant_uuid ? String(row.tenant_uuid) : null,
    consecutive_failures: Number(row.consecutive_failures ?? 0),
    last_success_at: row.last_success_at ? String(row.last_success_at) : null,
    last_failure_at: row.last_failure_at ? String(row.last_failure_at) : null,
    next_canary_at: row.next_canary_at ? String(row.next_canary_at) : null,
    paused_reason: row.paused_reason ? String(row.paused_reason) : null,
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  }
  if (options.includeSecret) {
    out.secret = options.rawSecret ?? (row.encrypted_secret ? unseal(String(row.encrypted_secret), appKey()) : null)
  }
  return out
}

async function findWebhookRow(teamId: number, idParam: string) {
  const rows = await sqlRun(
    `SELECT w.*, c.uuid AS cluster_uuid, t.uuid AS tenant_uuid
       FROM webhook_endpoints w
       LEFT JOIN sending_clusters c ON c.id = w.sending_cluster_id
       LEFT JOIN tenants t ON t.id = w.tenant_id
      WHERE w.team_id = ? AND w.direction = ? AND (w.uuid = ? OR CAST(w.id AS TEXT) = ?) LIMIT 1`,
    [teamId, 'outbound', idParam, idParam],
  )
  return rows[0] ?? null
}

// ============================================================================
// Outbound Delivery Webhooks
// ============================================================================

export async function listOutboundWebhooks(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    `SELECT w.*, c.uuid AS cluster_uuid, t.uuid AS tenant_uuid
       FROM webhook_endpoints w
       LEFT JOIN sending_clusters c ON c.id = w.sending_cluster_id
       LEFT JOIN tenants t ON t.id = w.tenant_id
      WHERE w.team_id = ? AND w.direction = ?
      ORDER BY w.created_at DESC`,
    [principal.teamId, 'outbound'],
  )
  return apiJson({ webhooks: rows.map(r => serializeWebhook(r)) })
}

export async function showOutboundWebhook(principal: InfraPrincipal, idParam: string): Promise<Response> {
  const row = await findWebhookRow(principal.teamId, idParam)
  if (!row) return apiError(404, { error: 'Not found' })
  const deliveries = await sqlRun(
    'SELECT uuid, attempt, status, http_status, response_excerpt, next_retry_at, delivered_at, created_at FROM email_webhook_deliveries WHERE webhook_endpoint_id = ? ORDER BY created_at DESC LIMIT 25',
    [row.id],
  )
  return apiJson({
    webhook: serializeWebhook(row, { includeSecret: principal.isAdmin }),
    recent_deliveries: deliveries.map(d => ({
      id: String(d.uuid),
      attempt: Number(d.attempt ?? 0),
      status: String(d.status),
      http_status: d.http_status ? Number(d.http_status) : null,
      response_excerpt: d.response_excerpt ? String(d.response_excerpt) : null,
      next_retry_at: d.next_retry_at ? String(d.next_retry_at) : null,
      delivered_at: d.delivered_at ? String(d.delivered_at) : null,
      created_at: String(d.created_at),
    })),
  })
}

export async function createOutboundWebhook(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const url = String(body.url ?? '').trim()
  const name = String(body.name ?? `Webhook ${Date.now()}`).trim().slice(0, 120)
  const events = Array.isArray(body.events) && body.events.length > 0
    ? body.events.map(e => String(e).trim())
    : ['delivered', 'bounce', 'deferred', 'dropped', 'spamreport', 'unsubscribe']
  const format = body.format === 'commshq_json' ? 'commshq_json' : 'sendgrid_event'

  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('bad protocol')
  }
  catch {
    return validationErrors(['url must be a valid HTTP or HTTPS endpoint'])
  }

  let clusterId: number | null = null
  if (body.cluster_id) {
    const c = await findClusterRow(principal.teamId, String(body.cluster_id))
    if (!c) return apiError(404, { error: 'not_found', field: 'cluster_id', message: 'Cluster not found.' })
    clusterId = Number(c.id)
  }
  let tenantId: number | null = null
  if (body.tenant_id) {
    const t = await resolveTenantRow(principal.teamId, String(body.tenant_id))
    if (!t) return apiError(404, { error: 'not_found', field: 'tenant_id', message: 'Tenant not found.' })
    tenantId = Number(t.id)
  }

  const rawSecret = `whsec_${randomBytes(24).toString('base64url')}`
  const uuid = randomUUID()
  const now = new Date().toISOString()

  await sqlRun(
    `INSERT INTO webhook_endpoints (uuid, team_id, name, provider, direction, url, encrypted_secret, events, status, sending_cluster_id, tenant_id, format, health_status, consecutive_failures, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, name, 'mail', 'outbound', url, seal(rawSecret, appKey()), JSON.stringify(events), 'active', clusterId, tenantId, format, 'idle', 0, now, now],
  )
  const created = await findWebhookRow(principal.teamId, uuid)
  return apiJson({ webhook: serializeWebhook(created!, { includeSecret: true, rawSecret }) }, 201)
}

export async function updateOutboundWebhook(principal: InfraPrincipal, idParam: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findWebhookRow(principal.teamId, idParam)
  if (!row) return apiError(404, { error: 'Not found' })
  const sets: string[] = []
  const params: unknown[] = []
  if (body.name !== undefined) { sets.push('name = ?'); params.push(String(body.name).trim().slice(0, 120)) }
  if (body.url !== undefined) { sets.push('url = ?'); params.push(String(body.url).trim()) }
  if (Array.isArray(body.events)) { sets.push(`events = ${JSON_PARAM}`); params.push(JSON.stringify(body.events.map(String))) }
  if (body.format === 'sendgrid_event' || body.format === 'commshq_json') { sets.push('format = ?'); params.push(body.format) }
  if (body.status === 'active' || body.status === 'paused') {
    sets.push('status = ?'); params.push(body.status)
    if (body.status === 'active') {
      sets.push('consecutive_failures = ?', 'next_canary_at = NULL', 'paused_reason = NULL')
      params.push(0)
    }
  }
  if (sets.length > 0) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString(), row.id)
    await sqlRun(`UPDATE webhook_endpoints SET ${sets.join(', ')} WHERE id = ?`, params)
  }
  const updated = await findWebhookRow(principal.teamId, idParam)
  return apiJson({ webhook: serializeWebhook(updated!, { includeSecret: principal.isAdmin }) })
}

export async function deleteOutboundWebhook(principal: InfraPrincipal, idParam: string): Promise<Response> {
  const row = await findWebhookRow(principal.teamId, idParam)
  if (!row) return apiError(404, { error: 'Not found' })
  await sqlRun('DELETE FROM email_webhook_deliveries WHERE webhook_endpoint_id = ?', [row.id])
  await sqlRun('DELETE FROM webhook_endpoints WHERE id = ?', [row.id])
  return apiJson({ deleted: true, id: String(row.uuid) })
}

export async function sendTestWebhook(principal: InfraPrincipal, idParam: string): Promise<Response> {
  const row = await findWebhookRow(principal.teamId, idParam)
  if (!row) return apiError(404, { error: 'Not found' })
  const secret = unseal(String(row.encrypted_secret ?? ''), appKey()) ?? ''
  const now = Math.floor(Date.now() / 1000)
  const payload = JSON.stringify([{
    event: 'delivered',
    email: 'test@commshq.org',
    timestamp: now,
    sg_event_id: `test_${randomUUID()}`,
    sg_message_id: `test_${randomUUID()}`,
    test: true,
    commshq_webhook_id: String(row.uuid),
  }])
  const sig = createHmac('sha256', secret).update(payload).digest('hex')
  try {
    const res = await fetch(String(row.url), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-commshq-signature': `sha256=${sig}`,
        'x-commshq-test': '1',
      },
      body: payload,
      signal: AbortSignal.timeout(5_000),
    })
    const excerpt = (await res.text().catch(() => '')).slice(0, 300)
    return apiJson({ delivered: res.ok, http_status: res.status, response_excerpt: excerpt })
  }
  catch (err) {
    return apiJson({ delivered: false, http_status: 0, error: (err as Error).message })
  }
}

export async function replayWebhookDelivery(principal: InfraPrincipal, idParam: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findWebhookRow(principal.teamId, idParam)
  if (!row) return apiError(404, { error: 'Not found' })
  const deliveryId = body.delivery_id ? String(body.delivery_id) : null
  const now = new Date().toISOString()
  if (deliveryId) {
    await sqlRun(
      'UPDATE email_webhook_deliveries SET status = ?, attempt = 0, next_retry_at = ?, updated_at = ? WHERE webhook_endpoint_id = ? AND uuid = ?',
      ['pending', now, now, row.id, deliveryId],
    )
  }
  else {
    await sqlRun(
      'UPDATE email_webhook_deliveries SET status = ?, attempt = 0, next_retry_at = ?, updated_at = ? WHERE webhook_endpoint_id = ? AND status = ?',
      ['pending', now, now, row.id, 'dead'],
    )
  }
  const processed = await deliverPendingWebhooks(20)
  return apiJson({ replayed: true, processed })
}

export async function deliverPendingWebhooks(limit = 50): Promise<{ delivered: number, retried: number, dead: number }> {
  const nowIso = new Date().toISOString()
  const rows = await sqlRun(
    `SELECT d.*, w.url, w.encrypted_secret, w.status AS endpoint_status, w.consecutive_failures, w.next_canary_at
       FROM email_webhook_deliveries d
       JOIN webhook_endpoints w ON w.id = d.webhook_endpoint_id
      WHERE d.status IN ('pending', 'retrying')
        AND (d.next_retry_at IS NULL OR d.next_retry_at <= ?)
      ORDER BY d.created_at ASC LIMIT ?`,
    [nowIso, limit],
  )
  let delivered = 0
  let retried = 0
  let dead = 0

  for (const row of rows) {
    if (row.endpoint_status === 'paused') continue
    if (row.next_canary_at && Date.parse(String(row.next_canary_at)) > Date.now()) continue

    const secret = unseal(String(row.encrypted_secret ?? ''), appKey()) ?? ''
    const payload = String(row.payload ?? '[]')
    const sig = createHmac('sha256', secret).update(payload).digest('hex')
    const attempt = Number(row.attempt ?? 0) + 1
    let ok = false
    let httpStatus = 0
    let excerpt = ''

    try {
      const res = await fetch(String(row.url), {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-commshq-signature': `sha256=${sig}`,
        },
        body: payload,
        signal: AbortSignal.timeout(8_000),
      })
      httpStatus = res.status
      ok = res.ok
      excerpt = (await res.text().catch(() => '')).slice(0, 400)
    }
    catch (err) {
      excerpt = (err as Error).message.slice(0, 400)
    }

    const ts = new Date().toISOString()
    if (ok) {
      delivered++
      await sqlRun('UPDATE email_webhook_deliveries SET status = ?, attempt = ?, http_status = ?, response_excerpt = ?, delivered_at = ?, updated_at = ? WHERE id = ?', ['delivered', attempt, httpStatus, excerpt, ts, ts, row.id])
      await sqlRun('UPDATE webhook_endpoints SET health_status = ?, consecutive_failures = 0, last_success_at = ?, next_canary_at = NULL, updated_at = ? WHERE id = ?', ['up', ts, ts, row.webhook_endpoint_id])
    }
    else {
      const nextFailures = Number(row.consecutive_failures ?? 0) + 1
      const canaryAt = nextFailures >= CANARY_THRESHOLD ? new Date(Date.now() + CANARY_COOLDOWN_MS).toISOString() : null
      const health = nextFailures >= CANARY_THRESHOLD ? 'down' : 'retrying'
      await sqlRun('UPDATE webhook_endpoints SET health_status = ?, consecutive_failures = ?, last_failure_at = ?, next_canary_at = ?, updated_at = ? WHERE id = ?', [health, nextFailures, ts, canaryAt, ts, row.webhook_endpoint_id])

      if (attempt >= WEBHOOK_BACKOFF_MS.length) {
        dead++
        await sqlRun('UPDATE email_webhook_deliveries SET status = ?, attempt = ?, http_status = ?, response_excerpt = ?, updated_at = ? WHERE id = ?', ['dead', attempt, httpStatus, excerpt, ts, row.id])
      }
      else {
        retried++
        const nextRetry = new Date(Date.now() + WEBHOOK_BACKOFF_MS[attempt - 1]!).toISOString()
        await sqlRun('UPDATE email_webhook_deliveries SET status = ?, attempt = ?, http_status = ?, response_excerpt = ?, next_retry_at = ?, updated_at = ? WHERE id = ?', ['retrying', attempt, httpStatus, excerpt, nextRetry, ts, row.id])
      }
    }
  }
  return { delivered, retried, dead }
}

// ============================================================================
// Granular Message Events + Structured Rule-Group Filtering
// ============================================================================

const FILTER_COLUMNS: Record<string, string> = {
  event_type: 'e.event_type',
  recipient: 'e.recipient',
  sender: 'e.sender',
  subject: 'e.subject',
  mx_provider: 'e.mx_provider',
  sending_ip: 'e.sending_ip',
  bounce_classification: 'e.bounce_classification',
  smtp_code: 'e.smtp_code',
  message_id: 'e.message_id',
}

function buildQueryFilterSql(node: unknown, params: unknown[], depth = 0): string | null {
  if (!node || typeof node !== 'object' || depth > 5) return null
  const obj = node as Record<string, unknown>
  if (Array.isArray(obj.rules)) {
    const comb = String(obj.combinator ?? 'and').toLowerCase() === 'or' ? 'OR' : 'AND'
    const parts = obj.rules.map(r => buildQueryFilterSql(r, params, depth + 1)).filter(Boolean) as string[]
    return parts.length > 0 ? `(${parts.join(` ${comb} `)})` : null
  }
  const col = FILTER_COLUMNS[String(obj.field ?? '')]
  if (!col) return null
  const op = String(obj.operator ?? 'eq').toLowerCase()
  const val = obj.value
  if (op === 'eq') { params.push(String(val ?? '')); return `${col} = ?` }
  if (op === 'neq') { params.push(String(val ?? '')); return `${col} != ?` }
  if (op === 'contains') { params.push(`%${String(val ?? '').toLowerCase()}%`); return `LOWER(${col}) LIKE ?` }
  if (op === 'in' && Array.isArray(val) && val.length > 0) {
    const ph = val.map(() => '?').join(', ')
    params.push(...val.map(String))
    return `${col} IN (${ph})`
  }
  return null
}

function serializeEvent(row: Record<string, unknown>, maskPii: boolean) {
  const explanation = row.explanation ? String(row.explanation) : null
  const nextStep = row.next_step ? String(row.next_step) : null
  const rawSubject = row.subject ? String(row.subject) : null
  return {
    id: String(row.uuid),
    event_type: String(row.event_type),
    recipient: String(row.recipient),
    sender: row.sender ? String(row.sender) : null,
    subject: rawSubject ? (maskPii ? maskSupportPii(rawSubject) : rawSubject) : null,
    message_id: row.message_id ? String(row.message_id) : null,
    mx_provider: row.mx_provider ? String(row.mx_provider) : 'other',
    sending_ip: row.sending_ip ? String(row.sending_ip) : null,
    bounce_classification: row.bounce_classification ? String(row.bounce_classification) : null,
    bounce_type: row.bounce_type ? String(row.bounce_type) : null,
    bounce_reason: row.bounce_reason ? (maskPii ? maskSupportPii(String(row.bounce_reason)) : String(row.bounce_reason)) : null,
    smtp_code: row.smtp_code ? String(row.smtp_code) : null,
    enhanced_code: row.enhanced_code ? String(row.enhanced_code) : null,
    attempt: Number(row.attempt ?? 1),
    explanation,
    next_step: nextStep,
    unique_args: parseJsonField(row.unique_args, {}),
    occurred_at: String(row.occurred_at),
  }
}

export async function listMessageEvents(principal: InfraPrincipal, url: URL): Promise<Response> {
  const startedAt = Date.now()
  const conds = ['e.team_id = ?']
  const params: unknown[] = [principal.teamId]

  const eventType = url.searchParams.get('event_type')
  const recipient = url.searchParams.get('recipient')
  const mxProvider = url.searchParams.get('mx_provider')
  const since = url.searchParams.get('since')
  const until = url.searchParams.get('until')
  const rawQuery = url.searchParams.get('query')
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 50)))

  if (eventType) { conds.push('e.event_type = ?'); params.push(eventType) }
  if (recipient) { conds.push('LOWER(e.recipient) = ?'); params.push(recipient.trim().toLowerCase()) }
  if (mxProvider) { conds.push('e.mx_provider = ?'); params.push(mxProvider.trim().toLowerCase()) }
  if (since) { conds.push('e.occurred_at >= ?'); params.push(since) }
  if (until) { conds.push('e.occurred_at <= ?'); params.push(until) }

  if (rawQuery) {
    try {
      const parsed = JSON.parse(rawQuery)
      const sqlClause = buildQueryFilterSql(parsed, params)
      if (sqlClause) conds.push(sqlClause)
    }
    catch {
      return apiError(422, { error: 'invalid_query', field: 'query', message: 'query must be valid JSON rule-group syntax.' })
    }
  }

  params.push(limit)
  const rows = await sqlRun(
    `SELECT e.* FROM message_events e WHERE ${conds.join(' AND ')} ORDER BY e.occurred_at DESC LIMIT ?`,
    params,
  )
  if (Date.now() - startedAt > 2_000) {
    return apiError(422, { error: 'query_timeout', message: 'Event query exceeded the 2 second time budget. Narrow the date range.' })
  }

  const maskPii = principal.scope === 'support' || !principal.isAdmin
  return apiJson({ events: rows.map(r => serializeEvent(r, maskPii)) })
}

export async function showMessageEvent(principal: InfraPrincipal, eventId: string): Promise<Response> {
  const row = (await sqlRun('SELECT * FROM message_events WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, eventId, eventId]))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  const maskPii = principal.scope === 'support' || !principal.isAdmin
  return apiJson({ event: serializeEvent(row, maskPii) })
}

export async function listMessageEventMetadata(): Promise<Response> {
  return apiJson({
    event_types: ['processed', 'delivered', 'deferred', 'bounce', 'dropped', 'spamreport', 'unsubscribe', 'open', 'click'],
    bounce_classifications: ['invalid_address', 'mailbox_unavailable', 'content_policy', 'reputation', 'frequency_volume', 'connection_timeout', 'unclassified'],
    mx_providers: ['gmail', 'outlook', 'yahoo', 'icloud', 'fastmail', 'proofpoint', 'mimecast', 'other'],
    filter_fields: Object.keys(FILTER_COLUMNS),
    operators: ['eq', 'neq', 'contains', 'in'],
  })
}

// ============================================================================
// Recipient Lookup ("Why didn't jane@example.com get my email?")
// ============================================================================

export async function lookupRecipient(principal: InfraPrincipal, emailParam: string): Promise<Response> {
  const email = emailParam.trim().toLowerCase()
  if (!email || !email.includes('@')) return validationErrors(['email query parameter is required'])

  await recordAccessLog(principal, 'recipient_lookup', email)

  const suppressions = await (async () => {
    try {
      return await sqlRun('SELECT id, recipient AS email, reason, created_at FROM communication_suppressions WHERE team_id = ? AND channel = ? AND LOWER(recipient) = ? AND lifted_at IS NULL LIMIT 5', [principal.teamId, 'email', email])
    }
    catch {
      return [] as Record<string, unknown>[]
    }
  })()
  const events = await sqlRun('SELECT * FROM message_events WHERE team_id = ? AND LOWER(recipient) = ? ORDER BY occurred_at DESC LIMIT 25', [principal.teamId, email])

  const maskPii = principal.scope === 'support' || !principal.isAdmin
  const latest = events[0]
  const suppressed = suppressions.length > 0

  let summary = 'No recent delivery events found for this recipient.'
  let customerExplanation = 'We have not recorded a recent email to this address yet.'
  let nextStep = 'Verify the address spelling and confirm your application triggered the send.'

  if (suppressed) {
    const reason = String(suppressions[0]!.reason ?? 'suppressed')
    summary = `Suppressed (${reason}). Future sends are blocked automatically.`
    customerExplanation = `This email address is currently suppressed because of a previous ${reason.replace(/_/g, ' ')}.`
    nextStep = 'Confirm the address is valid with the customer before removing the suppression.'
  }
  else if (latest) {
    const evType = String(latest.event_type)
    if (evType === 'delivered') {
      summary = `Last message was accepted by ${String(latest.mx_provider ?? 'the receiving server')} at ${String(latest.occurred_at)}.`
      customerExplanation = 'The receiving email provider accepted this message for delivery. Ask the customer to check spam or Promotions.'
      nextStep = 'Share the delivery timestamp and Message-ID with the customer if they still cannot locate it.'
    }
    else {
      const classified = classifyBounce({
        response: latest.bounce_reason ? String(latest.bounce_reason) : null,
        smtpCode: latest.smtp_code ? String(latest.smtp_code) : null,
        enhancedCode: latest.enhanced_code ? String(latest.enhanced_code) : null,
        mxHost: latest.mx_provider ? String(latest.mx_provider) : null,
        isComplaint: evType === 'spamreport',
      })
      summary = `${evType} (${classified.classification}): ${classified.explanation}`
      customerExplanation = classified.explanation
      nextStep = classified.nextStep
    }
  }

  return apiJson({
    recipient: email,
    suppressed,
    suppression: suppressed ? { reason: String(suppressions[0]!.reason), created_at: String(suppressions[0]!.created_at) } : null,
    summary,
    customer_explanation: customerExplanation,
    next_step: nextStep,
    recent_events: events.map(e => serializeEvent(e, maskPii)),
  })
}

// ============================================================================
// 6-Dimension Delivery Analytics + Comparison + Anomaly Detection
// ============================================================================

export async function getDeliveryAnalytics(principal: InfraPrincipal, url: URL): Promise<Response> {
  const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days') || 7)))
  const groupBy = url.searchParams.get('group_by') || 'mx_provider'
  const compare = url.searchParams.get('compare') === 'true'
  const since = new Date(Date.now() - days * 86_400_000).toISOString()

  const rows = await sqlRun(
    'SELECT event_type, mx_provider, sending_ip, bounce_classification, sending_cluster_id, tenant_id, sender_domain_id, occurred_at FROM message_events WHERE team_id = ? AND occurred_at >= ?',
    [principal.teamId, since],
  )

  const summarize = (list: Record<string, unknown>[]) => {
    const totals = { processed: 0, delivered: 0, deferred: 0, bounce: 0, dropped: 0, spamreport: 0, unsubscribe: 0, open: 0, click: 0 }
    for (const r of list) {
      const k = String(r.event_type) as keyof typeof totals
      if (k in totals) totals[k]++
    }
    const attempts = Math.max(1, totals.delivered + totals.bounce + totals.dropped)
    return {
      ...totals,
      delivery_rate: Number(((totals.delivered / attempts) * 100).toFixed(2)),
      bounce_rate: Number(((totals.bounce / attempts) * 100).toFixed(2)),
      complaint_rate: Number(((totals.spamreport / Math.max(1, totals.delivered)) * 100).toFixed(4)),
    }
  }

  const dimColMap: Record<string, string> = {
    mx_provider: 'mx_provider',
    sending_ip: 'sending_ip',
    bounce_classification: 'bounce_classification',
    cluster_id: 'sending_cluster_id',
    tenant_id: 'tenant_id',
    sending_domain_id: 'sender_domain_id',
  }
  const col = dimColMap[groupBy] ?? 'mx_provider'
  const buckets = new Map<string, Record<string, unknown>[]>()
  for (const r of rows) {
    const key = String(r[col] ?? 'unassigned')
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key)!.push(r)
  }

  const breakdown = [...buckets.entries()].map(([dimension, items]) => ({
    dimension,
    ...summarize(items),
  }))

  let previousTotals: ReturnType<typeof summarize> | null = null
  if (compare) {
    const prevStart = new Date(Date.now() - days * 2 * 86_400_000).toISOString()
    const prevRows = await sqlRun(
      'SELECT event_type FROM message_events WHERE team_id = ? AND occurred_at >= ? AND occurred_at < ?',
      [principal.teamId, prevStart, since],
    )
    previousTotals = summarize(prevRows)
  }

  const currentTotals = summarize(rows)
  const anomalies: Array<{ severity: 'warning' | 'critical', dimension: string, message: string }> = []
  if (currentTotals.bounce_rate >= 5) {
    anomalies.push({ severity: 'critical', dimension: 'bounce_rate', message: `Overall bounce rate is ${currentTotals.bounce_rate}% (threshold: 5%).` })
  }
  if (currentTotals.complaint_rate >= 0.1) {
    anomalies.push({ severity: 'critical', dimension: 'complaint_rate', message: `Spam complaint rate is ${currentTotals.complaint_rate}% (Google/Yahoo threshold: 0.1%).` })
  }

  return apiJson({
    window_days: days,
    group_by: groupBy,
    totals: currentTotals,
    ...(compare ? { previous_totals: previousTotals } : {}),
    breakdown,
    anomalies,
  })
}

// ============================================================================
// Access Log & Support Tickets
// ============================================================================

export async function listAccessLogs(principal: InfraPrincipal, url: URL): Promise<Response> {
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 50)))
  const rows = await sqlRun(
    'SELECT * FROM access_log_entries WHERE team_id = ? ORDER BY occurred_at DESC LIMIT ?',
    [principal.teamId, limit],
  )
  return apiJson({
    access_logs: rows.map(r => ({
      id: String(r.uuid),
      actor_user_id: r.actor_user_id ? Number(r.actor_user_id) : null,
      actor_key_id: r.actor_key_id ? String(r.actor_key_id) : null,
      channel: String(r.channel),
      action: String(r.action),
      target: String(r.target),
      metadata: parseJsonField(r.metadata, {}),
      occurred_at: String(r.occurred_at),
    })),
  })
}

export async function listSupportTickets(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun('SELECT * FROM support_tickets WHERE team_id = ? ORDER BY updated_at DESC LIMIT 100', [principal.teamId])
  return apiJson({
    tickets: rows.map(r => ({
      id: String(r.uuid),
      subject: String(r.subject),
      category: String(r.category),
      status: String(r.status),
      resolved_at: r.resolved_at ? String(r.resolved_at) : null,
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
    })),
  })
}

export async function createSupportTicket(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const subject = String(body.subject ?? '').trim()
  const message = String(body.body ?? body.message ?? '').trim()
  const category = ['sending', 'domains', 'receiving', 'billing', 'account', 'other'].includes(String(body.category ?? ''))
    ? String(body.category)
    : 'other'
  if (!subject || subject.length > 80) return validationErrors(['subject is required and must be at most 80 characters'])
  if (!message) return validationErrors(['body is required'])

  const openCountRow = (await sqlRun('SELECT COUNT(*) AS cnt FROM support_tickets WHERE team_id = ? AND status IN (?, ?)', [principal.teamId, 'open', 'pending']))[0]
  if (Number(openCountRow?.cnt ?? 0) >= 20) {
    return apiError(422, { error: 'ticket_limit_reached', message: 'Teams may have at most 20 open support tickets at once.' })
  }

  const now = new Date().toISOString()
  const uuid = randomUUID()
  await sqlRun(
    'INSERT INTO support_tickets (uuid, team_id, created_by_user_id, subject, category, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [uuid, principal.teamId, principal.userId, subject, category, 'open', now, now],
  )
  const ticket = (await sqlRun('SELECT id FROM support_tickets WHERE uuid = ? LIMIT 1', [uuid]))[0]
  await sqlRun(
    'INSERT INTO support_ticket_messages (uuid, support_ticket_id, sender_role, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [randomUUID(), ticket!.id, 'customer', message, now, now],
  )
  return apiJson({ ticket: { id: uuid, subject, category, status: 'open', created_at: now } }, 201)
}

export async function showSupportTicket(principal: InfraPrincipal, ticketId: string): Promise<Response> {
  const ticket = (await sqlRun('SELECT * FROM support_tickets WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, ticketId, ticketId]))[0]
  if (!ticket) return apiError(404, { error: 'Not found' })
  const msgs = await sqlRun('SELECT * FROM support_ticket_messages WHERE support_ticket_id = ? ORDER BY created_at ASC', [ticket.id])
  return apiJson({
    ticket: {
      id: String(ticket.uuid),
      subject: String(ticket.subject),
      category: String(ticket.category),
      status: String(ticket.status),
      resolved_at: ticket.resolved_at ? String(ticket.resolved_at) : null,
      messages: msgs.map(m => ({ id: String(m.uuid), sender_role: String(m.sender_role), body: String(m.body), created_at: String(m.created_at) })),
      created_at: String(ticket.created_at),
      updated_at: String(ticket.updated_at),
    },
  })
}

export async function replySupportTicket(principal: InfraPrincipal, ticketId: string, body: Record<string, unknown>): Promise<Response> {
  const ticket = (await sqlRun('SELECT * FROM support_tickets WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, ticketId, ticketId]))[0]
  if (!ticket) return apiError(404, { error: 'Not found' })
  const message = String(body.body ?? body.message ?? '').trim()
  if (!message) return validationErrors(['body is required'])
  const now = new Date().toISOString()
  const msgUuid = randomUUID()
  await sqlRun(
    'INSERT INTO support_ticket_messages (uuid, support_ticket_id, sender_role, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [msgUuid, ticket.id, 'customer', message, now, now],
  )
  // Replying to a resolved ticket reopens it automatically
  if (ticket.status === 'resolved') {
    await sqlRun('UPDATE support_tickets SET status = ?, resolved_at = NULL, updated_at = ? WHERE id = ?', ['open', now, ticket.id])
  }
  else {
    await sqlRun('UPDATE support_tickets SET updated_at = ? WHERE id = ?', [now, ticket.id])
  }
  return apiJson({ message: { id: msgUuid, sender_role: 'customer', body: message, created_at: now }, ticket_status: 'open' }, 201)
}
