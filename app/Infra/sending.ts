import { randomUUID } from 'node:crypto'
import process from 'node:process'
import { config } from '@stacksjs/config'
import { unseal } from '../Hq/sealed'
import { appOrigin, fallbackAddress, transport } from '../Hq/service'
import { messageProblem } from '../Hq/standing'
import { ensureSuppressed } from '../Support/consentLedger'
import { domainOfAddress } from '../Support/senderDomains'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, kycAllowedRecipients, parseJsonField, recordAccessLog } from './auth'
import { findClusterRow, hashRequestFingerprint, resolveTenantRow, serializeCluster, verifySmtpPassword } from './clusters'
import { apiError, apiJson, validationErrors } from './errors'
import { OUTBOUND_RETENTION_OPTIONS, VALID_RETENTION_DAYS } from './plans'
import {
  AVAILABLE_FIREWALL_CHECKS,
  canonicalizePlusAddress,
  classifyBounce,
  evaluateEmailFirewall,
  extractControlHeaders,
  type FirewallCheckId,
  renderHostedEmailTemplate,
  renderLiquid,
  verifyEmailAttachments,
} from './primitives'

/**
 * Multi-path email sending (`POST /api/v1/emails`, `/clusters/:id/sends`,
 * `/emails/bulk`, `/api/inject/v1`), Team Pre-send Firewall, Suppressions API
 * (plus-stripped matching, CSV import, bulk delete), Outbound Retention & `.eml`
 * storage, and `X-Report-Abuse` / public abuse reporting.
 */

const RESERVED_HEADER_RE = /^(?:from|sender|to|cc|bcc|reply-to|subject|date|received|return-path|mime-version|dkim-signature|authentication-results|x-tenant-id|x-postshibaref|x-commshq-ref|x-report-abuse|feedback-id|x-mailer|x-complaints-to|content-.*|resent-.*)$/i

function appKey(): string {
  return String(config.app?.key || process.env.APP_KEY || 'commshq-dev-key')
}

function normalizeRecipientList(raw: unknown): string[] {
  if (!raw) return []
  const items = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [raw]
  const out: string[] = []
  for (const item of items) {
    const str = typeof item === 'string' ? item : (item && typeof item === 'object' ? String((item as { email?: unknown, address?: unknown }).email ?? (item as { address?: unknown }).address ?? '') : '')
    const angled = /<([^<>]+)>\s*$/.exec(str)
    const clean = (angled ? angled[1]! : str).trim().toLowerCase()
    if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(clean)) out.push(clean)
  }
  return [...new Set(out)]
}

function filterAllowedHeaders(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<string, string> = {}
  for (const [rawKey, val] of Object.entries(raw as Record<string, unknown>)) {
    const key = rawKey.replace(/_/g, '-').trim()
    if (typeof val !== 'string' || /[\r\n]/.test(val) || val.length > 998) continue
    if (!/^[!-9;-~]{1,80}$/.test(key)) continue
    if (RESERVED_HEADER_RE.test(key)) continue
    out[key] = val
  }
  return out
}

async function loadTeamFirewall(teamId: number): Promise<{ enabledChecks: FirewallCheckId[], entries: Array<{ id: string, list: 'allow' | 'deny', value: string, created_at: string }> }> {
  const [cfgRows, entryRows] = await Promise.all([
    sqlRun('SELECT enabled_checks FROM email_firewall_configs WHERE team_id = ? LIMIT 1', [teamId]),
    sqlRun('SELECT uuid, list, value, created_at FROM email_firewall_entries WHERE team_id = ? ORDER BY created_at ASC', [teamId]),
  ])
  return {
    enabledChecks: parseJsonField<FirewallCheckId[]>(cfgRows[0]?.enabled_checks, []),
    entries: entryRows.map(r => ({
      id: String(r.uuid),
      list: String(r.list) as 'allow' | 'deny',
      value: String(r.value),
      created_at: String(r.created_at),
    })),
  }
}

async function teamSuppressedSet(teamId: number, recipients: string[]): Promise<Set<string>> {
  if (recipients.length === 0) return new Set()
  const canonicals = new Set<string>()
  for (const r of recipients) {
    canonicals.add(r.toLowerCase())
    const c = canonicalizePlusAddress(r)?.canonical
    if (c) canonicals.add(c)
  }
  const list = [...canonicals]
  const marks = list.map(() => '?').join(', ')
  const rows = await sqlRun(
    `SELECT recipient FROM communication_suppressions WHERE team_id = ? AND channel = ? AND lifted_at IS NULL AND recipient IN (${marks})`,
    [teamId, 'email', ...list],
  )
  const hit = new Set(rows.map(r => String(r.recipient).toLowerCase()))
  const suppressed = new Set<string>()
  for (const r of recipients) {
    const c = canonicalizePlusAddress(r)?.canonical ?? r.toLowerCase()
    if (hit.has(r.toLowerCase()) || hit.has(c)) suppressed.add(r)
  }
  return suppressed
}

async function recordMessageEvent(input: {
  teamId: number
  clusterId?: number | null
  tenantId?: number | null
  senderDomainId?: number | null
  eventType: string
  recipient: string
  sender?: string
  subject?: string
  messageId?: string
  dropReason?: string
  uniqueArgs?: Record<string, unknown>
}): Promise<void> {
  const eventUuid = randomUUID()
  const now = new Date().toISOString()
  const classified = input.dropReason ? classifyBounce({ dropReason: input.dropReason }) : null
  await sqlRun(
    `INSERT INTO message_events (uuid, team_id, sending_cluster_id, tenant_id, sender_domain_id, event_type, recipient, sender, subject, message_id, mx_provider, bounce_classification, bounce_reason, attempt, explanation, next_step, unique_args, payload, occurred_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?, ?)`,
    [
      eventUuid,
      input.teamId,
      input.clusterId ?? null,
      input.tenantId ?? null,
      input.senderDomainId ?? null,
      input.eventType,
      input.recipient,
      input.sender ?? null,
      input.subject?.slice(0, 998) ?? null,
      input.messageId ?? null,
      classified?.provider ?? 'other',
      classified?.classification ?? null,
      input.dropReason ?? null,
      1,
      classified?.explanation ?? null,
      classified?.nextStep ?? null,
      JSON.stringify(input.uniqueArgs ?? {}),
      JSON.stringify({ event: input.eventType, recipient: input.recipient, reason: input.dropReason ?? null }),
      now,
      now,
      now,
    ],
  )

  // Fan out to matching active outbound delivery webhooks (delivered asynchronously by DeliverOutboundWebhooks)
  try {
    const endpoints = await sqlRun(
      'SELECT id, events, format, sending_cluster_id, tenant_id FROM webhook_endpoints WHERE team_id = ? AND direction = ? AND status = ?',
      [input.teamId, 'outbound', 'active'],
    )
    const tsSec = Math.floor(Date.now() / 1000)
    for (const ep of endpoints) {
      if (ep.sending_cluster_id && input.clusterId && Number(ep.sending_cluster_id) !== input.clusterId) continue
      if (ep.tenant_id && input.tenantId && Number(ep.tenant_id) !== input.tenantId) continue
      const subscribed = parseJsonField<string[]>(ep.events, [])
      if (subscribed.length > 0 && !subscribed.includes(input.eventType) && !subscribed.includes('*')) continue
      const envelope = String(ep.format) === 'commshq_json'
        ? {
            id: eventUuid,
            event: input.eventType,
            email: input.recipient,
            sender: input.sender ?? null,
            message_id: input.messageId ?? null,
            reason: input.dropReason ?? null,
            bounce_classification: classified?.classification ?? null,
            unique_args: input.uniqueArgs ?? {},
            occurred_at: now,
          }
        : [{
            event: input.eventType,
            email: input.recipient,
            timestamp: tsSec,
            sg_event_id: eventUuid,
            sg_message_id: input.messageId ?? eventUuid,
            ...(input.dropReason ? { reason: input.dropReason } : {}),
            ...(input.uniqueArgs ?? {}),
          }]
      await sqlRun(
        `INSERT INTO email_webhook_deliveries (uuid, team_id, webhook_endpoint_id, event_ids, payload, attempt, status, next_retry_at, created_at, updated_at)
         VALUES (?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?)`,
        [randomUUID(), input.teamId, Number(ep.id), JSON.stringify([eventUuid]), JSON.stringify(envelope), 0, 'pending', now, now, now],
      )
    }
  }
  catch { /* non-blocking webhook fanout */ }
}

async function pickSendingCluster(teamId: number, explicitClusterId?: string | null, tenantDbId?: number | null): Promise<Record<string, unknown> | null> {
  if (explicitClusterId) {
    return findClusterRow(teamId, explicitClusterId)
  }
  if (tenantDbId) {
    const withCred = (await sqlRun(
      `SELECT c.* FROM sending_clusters c
         JOIN cluster_smtp_credentials s ON s.sending_cluster_id = c.id
        WHERE c.team_id = ? AND c.status = ? AND c.sending_ready = ? AND s.tenant_id = ? AND s.enabled = ?
        ORDER BY c.created_at ASC LIMIT 1`,
      [teamId, 'active', true, tenantDbId, true],
    ))[0]
    if (withCred) return withCred
  }
  return (await sqlRun(
    'SELECT * FROM sending_clusters WHERE team_id = ? AND status = ? AND sending_ready = ? ORDER BY created_at ASC LIMIT 1',
    [teamId, 'active', true],
  ))[0] ?? null
}

/**
 * Core compose + policy + cap + DKIM + archive + send handler shared by
 * `POST /api/v1/emails` and `POST /api/v1/teams/:team/clusters/:cluster/sends`.
 */
export async function composeAndQueueEmail(
  principal: InfraPrincipal,
  rawBody: Record<string, unknown>,
  options: { clusterId?: string | null, idempotencyKey?: string | null, allowSandbox?: boolean, source?: 'api' | 'bulk' | 'dashboard' } = {},
): Promise<Response> {
  const input = (rawBody.send && typeof rawBody.send === 'object' ? rawBody.send : rawBody) as Record<string, unknown>
  const sandbox = Boolean(options.allowSandbox && (input.sandbox === true || input.sandbox === 'true' || input.sandbox === 1))

  // 1. Idempotency check (24h window)
  const idemKey = options.idempotencyKey?.trim() || null
  const reqHash = idemKey ? hashRequestFingerprint({ clusterId: options.clusterId, sandbox, input }) : null
  if (idemKey && reqHash) {
    const prior = (await sqlRun(
      'SELECT * FROM idempotency_records WHERE team_id = ? AND scope = ? AND idem_key = ? AND expires_at > ? LIMIT 1',
      [principal.teamId, 'email_send', idemKey, new Date().toISOString()],
    ))[0]
    if (prior) {
      if (String(prior.request_hash) !== reqHash) {
        return apiError(409, { error: 'idempotency_conflict', message: 'Idempotency-Key reused with a different request body, cluster, or sandbox flag.' })
      }
      if (String(prior.state) === 'in_progress') {
        return apiError(409, { error: 'idempotency_in_progress', message: 'A request with this Idempotency-Key is still running.', retryable: true })
      }
      if (String(prior.state) === 'outcome_unknown') {
        return apiError(409, { error: 'idempotency_outcome_unknown', message: 'Previous request timed out and may have been queued.', retryable: false })
      }
      return apiJson(parseJsonField(prior.response_json, {}), Number(prior.response_status || 201))
    }
    const now = new Date()
    await sqlRun(
      `INSERT INTO idempotency_records (uuid, team_id, scope, idem_key, request_hash, state, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), principal.teamId, 'email_send', idemKey, reqHash, 'in_progress', new Date(now.getTime() + 86_400_000).toISOString(), now.toISOString(), now.toISOString()],
    )
  }

  const finishIdem = async (status: number, body: unknown, state: 'completed' | 'outcome_unknown' = 'completed'): Promise<Response> => {
    if (idemKey) {
      try {
        await sqlRun(
          'UPDATE idempotency_records SET state = ?, response_status = ?, response_json = ?, updated_at = ? WHERE team_id = ? AND scope = ? AND idem_key = ?',
          [state, status, JSON.stringify(body), new Date().toISOString(), principal.teamId, 'email_send', idemKey],
        )
      }
      catch { /* non-blocking idem update */ }
    }
    return apiJson(body, status)
  }

  // 2. Resolve tenant & cluster
  const tenant = await resolveTenantRow(principal.teamId, input.tenant ? String(input.tenant) : 'default')
  if (!tenant) return apiError(422, { error: 'invalid', field: 'tenant', message: 'Unknown tenant' })
  if (Boolean(tenant.suspended_at) || Boolean(tenant.operator_held)) {
    return apiError(403, { error: 'domain_unverified', field: 'from', message: 'The sending tenant is suspended.' })
  }

  const cluster = await pickSendingCluster(principal.teamId, options.clusterId, Number(tenant.id))
  if (!cluster) {
    return options.clusterId
      ? apiError(404, { error: 'Not found', message: 'Cluster not found on this team' })
      : apiError(403, { error: 'cluster_not_ready', field: 'cluster', message: 'No sending-ready cluster is available for this team.' })
  }
  if (!Boolean(cluster.sending_ready) || String(cluster.status) !== 'active') {
    return apiError(403, { error: 'cluster_not_ready', field: 'cluster', message: 'The selected cluster is not ready to send.' })
  }

  // 3. Recipients validation (<= 50)
  const to = normalizeRecipientList(input.to)
  const cc = normalizeRecipientList(input.cc)
  const bcc = normalizeRecipientList(input.bcc)
  const replyTo = normalizeRecipientList(input.reply_to ?? input.replyTo)
  if (to.length === 0) return apiError(422, { error: 'invalid', field: 'to', message: 'At least one valid recipient in to is required.' })
  const allRecipients = [...new Set([...to, ...cc, ...bcc])]
  if (allRecipients.length > 50) {
    return apiError(422, { error: 'too_many_recipients', field: 'to', message: 'to, cc, and bcc together may hold at most 50 addresses.' })
  }

  // 4. Template vs HTML/Text resolution
  let subject = typeof input.subject === 'string' ? input.subject.trim() : ''
  let html = typeof input.html === 'string' && input.html ? input.html : undefined
  let text = typeof input.text === 'string' && input.text ? input.text : undefined
  let templateDefaultFrom: string | null = null
  let templateDefaultReplyTo: string | null = null

  if (input.template && typeof input.template === 'object') {
    if (html || text) {
      return apiError(422, { error: 'invalid', field: 'template', message: 'Do not pass html or text together with template.' })
    }
    const tplRef = input.template as { id?: unknown, variables?: Record<string, unknown> }
    const needle = String(tplRef.id ?? '').trim()
    const tplRow = (await sqlRun(
      'SELECT * FROM message_templates WHERE team_id = ? AND (uuid = ? OR alias = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
      [principal.teamId, needle, needle.toLowerCase(), needle],
    ))[0]
    if (!tplRow || String(tplRow.status) !== 'published') {
      return apiError(422, { error: 'invalid', field: 'template', message: 'Template not found or not published.' })
    }
    const snap = (await sqlRun(
      'SELECT * FROM message_template_versions WHERE message_template_id = ? ORDER BY revision DESC LIMIT 1',
      [Number(tplRow.id)],
    ))[0] ?? tplRow
    try {
      const rendered = renderHostedEmailTemplate({
        subject: String(snap.subject ?? ''),
        html: String(snap.html_body ?? ''),
        text: String(snap.plain_text ?? ''),
        globalCss: String(snap.global_css ?? ''),
        variables: tplRef.variables ?? {},
      })
      if (!subject) subject = rendered.subject
      html = rendered.html
      text = rendered.text
      templateDefaultFrom = snap.default_from ? String(snap.default_from) : null
      templateDefaultReplyTo = snap.default_reply_to ? String(snap.default_reply_to) : null
    }
    catch (err) {
      return apiError(422, { error: 'invalid', field: 'template', message: err instanceof Error ? err.message : 'Template failed to render' })
    }
  }

  if (!subject || subject.length > 998 || /[\r\n]/.test(subject)) {
    return apiError(422, { error: 'invalid', field: 'subject', message: 'subject is required on a single line.' })
  }
  if (!html && !text) {
    return apiError(422, { error: 'invalid', field: 'html', message: 'html or text is required.' })
  }

  // 5. Attachments magic-byte verification
  const attResult = verifyEmailAttachments(Array.isArray(input.attachments) ? input.attachments : undefined)
  if (!attResult.ok) {
    return apiError(attResult.status, { error: attResult.code, field: attResult.field, message: attResult.message })
  }

  // 6. Resolve From & Sending Domain
  const rawFrom = typeof input.from === 'string' && input.from.trim() ? input.from.trim() : (templateDefaultFrom ?? '')
  const fromEmail = normalizeRecipientList(rawFrom)[0]
  let domainRow: Record<string, unknown> | null = null

  if (fromEmail) {
    const host = domainOfAddress(fromEmail)
    domainRow = (await sqlRun('SELECT * FROM sender_domains WHERE team_id = ? AND domain = ? LIMIT 1', [principal.teamId, host]))[0] ?? null
    if (!domainRow) {
      return apiError(403, { error: 'domain_unverified', field: 'from', message: `is on ${host}, which is not a sending domain on this team.` })
    }
    if (domainRow.tenant_id && Number(domainRow.tenant_id) !== Number(tenant.id)) {
      return apiError(403, { error: 'domain_unverified', field: 'from', message: `Domain ${host} belongs to another tenant.` })
    }
  }
  else {
    domainRow = (await sqlRun(
      'SELECT * FROM sender_domains WHERE team_id = ? AND (tenant_id = ? OR tenant_id IS NULL) AND status = ? AND suspended_at IS NULL LIMIT 1',
      [principal.teamId, Number(tenant.id), 'verified'],
    ))[0] ?? null
    if (!domainRow) {
      return apiError(403, { error: 'domain_unverified', field: 'from', message: 'No verified sending domain is ready on this tenant.' })
    }
  }

  if (Boolean(domainRow.suspended_at) || Boolean(domainRow.operator_held)) {
    return apiError(403, { error: 'domain_suspended', field: 'from', message: `Domain ${String(domainRow.domain)} is suspended.` })
  }
  if (String(domainRow.status) !== 'verified' && String(domainRow.dkim_status) !== 'verified') {
    return apiError(403, { error: 'domain_unverified', field: 'from', message: `Domain ${String(domainRow.domain)} DKIM or return-path is not verified.` })
  }

  const resolvedFrom = fromEmail || `hello@${String(domainRow.domain)}`

  // 7. KYC gate for pending teams
  if (principal.kycStatus === 'pending') {
    const allowed = await kycAllowedRecipients(principal.teamId)
    const blockedKyc = allRecipients.find(r => !allowed.has(r))
    if (blockedKyc) {
      return apiError(403, { error: 'kyc_required', field: 'to', message: `Account pending production approval: ${blockedKyc} is not a team member or team inbox address.` })
    }
  }

  // 8. Control headers & unique_args
  const extracted = extractControlHeaders(
    (input.headers && typeof input.headers === 'object' ? input.headers : {}) as Record<string, string>,
    (input.unique_args && typeof input.unique_args === 'object' ? input.unique_args : undefined) as Record<string, string | number | boolean | null> | undefined,
  )
  const cleanHeaders = filterAllowedHeaders(extracted.cleanedHeaders)

  // 9. Phishing shape check
  const displayName = rawFrom.includes('<') ? rawFrom.replace(/<[^>]+>/, '').replace(/^["']|["']$/g, '').trim() : ''
  const shapeErr = messageProblem({ fromName: displayName || String(domainRow.domain), ownDomain: String(domainRow.domain), html, text })
  if (shapeErr) return apiError(422, { error: 'invalid', field: 'html', message: shapeErr })

  // 10. Pre-send Email Firewall & Suppressions
  const firewall = await loadTeamFirewall(principal.teamId)
  for (const recipient of allRecipients) {
    const verdict = await evaluateEmailFirewall(recipient, { enabledChecks: firewall.enabledChecks, entries: firewall.entries })
    if (!verdict.allowed) {
      await recordMessageEvent({ teamId: principal.teamId, clusterId: Number(cluster.id), tenantId: Number(tenant.id), senderDomainId: Number(domainRow.id), eventType: 'dropped', recipient, sender: resolvedFrom, subject, dropReason: `firewall:${verdict.matchedRule}`, uniqueArgs: extracted.uniqueArgs })
      return apiError(403, { error: 'firewall', field: 'to', rule: verdict.matchedRule ?? 'firewall', message: `Recipient ${recipient} blocked by email firewall (${verdict.matchedRule}).` })
    }
  }

  const suppressedSet = await teamSuppressedSet(principal.teamId, allRecipients)
  const suppressed = allRecipients.filter(r => suppressedSet.has(r))
  const activeTo = to.filter(r => !suppressedSet.has(r))
  const activeCc = cc.filter(r => !suppressedSet.has(r))
  const activeBcc = bcc.filter(r => !suppressedSet.has(r))
  const activeAll = [...new Set([...activeTo, ...activeCc, ...activeBcc])]

  for (const s of suppressed) {
    await recordMessageEvent({ teamId: principal.teamId, clusterId: Number(cluster.id), tenantId: Number(tenant.id), senderDomainId: Number(domainRow.id), eventType: 'dropped', recipient: s, sender: resolvedFrom, subject, dropReason: 'suppressed', uniqueArgs: extracted.uniqueArgs })
  }

  const messageId = `${randomUUID()}@${String(domainRow.domain)}`
  if (activeAll.length === 0) {
    return finishIdem(200, { queued: false, message_id: messageId, from: resolvedFrom, to: [], suppressed, subject, unique_args: extracted.uniqueArgs })
  }

  // 11. Rolling 1h + 24h cluster capacity check
  const clusterInfo = await serializeCluster(cluster)
  const now = new Date()
  const hourAgo = new Date(now.getTime() - 3_600_000).toISOString()
  const dayAgo = new Date(now.getTime() - 86_400_000).toISOString()
  const sentHour = Number((await sqlRun('SELECT COUNT(*) AS cnt FROM message_events WHERE sending_cluster_id = ? AND event_type = ? AND occurred_at >= ?', [Number(cluster.id), 'processed', hourAgo]))[0]?.cnt ?? 0)
  const sentDay = Number((await sqlRun('SELECT COUNT(*) AS cnt FROM message_events WHERE sending_cluster_id = ? AND event_type = ? AND occurred_at >= ?', [Number(cluster.id), 'processed', dayAgo]))[0]?.cnt ?? 0)
  if (sentHour + activeAll.length > Number(clusterInfo.emails_per_hour) || sentDay + activeAll.length > Number(clusterInfo.emails_per_day)) {
    return apiError(429, { error: 'throttled', message: 'Cluster hourly or rolling 24-hour capacity limit reached.', retryable: true })
  }

  if (sandbox) {
    return finishIdem(200, { queued: false, sandbox: true, message_id: messageId, from: resolvedFrom, to: activeTo, suppressed, subject, unique_args: extracted.uniqueArgs })
  }

  // 12. Load DKIM private key, attach X-Report-Abuse, deliver via transport
  const keyRow = (await sqlRun('SELECT private_key_sealed FROM sender_domain_keys WHERE sender_domain_id = ? LIMIT 1', [Number(domainRow.id)]))[0]
  const privateKey = keyRow?.private_key_sealed ? unseal(String(keyRow.private_key_sealed), appKey()) : null
  const abuseUrl = `${appOrigin()}/abuse/${encodeURIComponent(String(domainRow.uuid))}?m=${encodeURIComponent(messageId)}`

  const sendHeaders: Record<string, string> = {
    ...cleanHeaders,
    'X-CommsHQ-Message': messageId,
    'X-Report-Abuse': abuseUrl,
    'Feedback-ID': `${String(tenant.slug)}:${String(cluster.uuid)}:commshq`,
  }

  const delivered = await transport({
    from: { name: rawFrom.includes('<') ? rawFrom.slice(0, rawFrom.indexOf('<')).trim() : String(domainRow.domain), address: resolvedFrom },
    to: activeTo,
    cc: activeCc,
    bcc: activeBcc,
    replyTo: replyTo.length > 0 ? replyTo : (templateDefaultReplyTo ? [templateDefaultReplyTo] : []),
    subject,
    html,
    text,
    headers: sendHeaders,
    tag: String(cluster.classification) === 'bulk' ? 'marketing' : 'transactional',
    ...(privateKey ? { signing: { domain: String(domainRow.domain), privateKey } } : {}),
  }).catch(err => ({ ok: false, error: err instanceof Error ? err.message : String(err) }))

  if (!delivered.ok) {
    return apiError(502, { error: 'inject_failed', message: delivered.error || 'Cluster could not queue the message.', retryable: true })
  }

  // 13. Record processed events + archive OutboundMessage if team retention > 0
  for (const recipient of activeAll) {
    await recordMessageEvent({ teamId: principal.teamId, clusterId: Number(cluster.id), tenantId: Number(tenant.id), senderDomainId: Number(domainRow.id), eventType: 'processed', recipient, sender: resolvedFrom, subject, messageId, uniqueArgs: extracted.uniqueArgs })
  }

  const retentionDays = Number((await sqlRun('SELECT outbound_retention_days FROM teams WHERE id = ? LIMIT 1', [principal.teamId]))[0]?.outbound_retention_days ?? 0)
  if (retentionDays > 0) {
    const expiresAt = new Date(now.getTime() + retentionDays * 86_400_000).toISOString()
    const rawEml = `From: ${resolvedFrom}\r\nTo: ${activeTo.join(', ')}\r\nSubject: ${subject}\r\nMessage-ID: <${messageId}>\r\n\r\n${text || html || ''}`
    await sqlRun(
      `INSERT INTO outbound_messages (uuid, team_id, sending_cluster_id, tenant_id, message_id, from_address, to_addresses, cc_addresses, bcc_addresses, subject, source, sandbox, bytesize, text_body, html_body, raw_eml, attachments_meta, retention_days, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?)`,
      [
        randomUUID(), principal.teamId, Number(cluster.id), Number(tenant.id), `<${messageId}>`, resolvedFrom,
        JSON.stringify(activeTo), JSON.stringify(activeCc), JSON.stringify(activeBcc), subject, options.source ?? 'api', false,
        Buffer.byteLength(rawEml, 'utf8'), text ?? null, html ?? null, rawEml,
        JSON.stringify(attResult.attachments.map(a => ({ filename: a.filename, content_type: a.contentType, size: a.size }))),
        retentionDays, expiresAt, now.toISOString(), now.toISOString(),
      ],
    )
  }

  return finishIdem(201, {
    queued: true,
    message_id: messageId,
    from: resolvedFrom,
    to: activeTo,
    suppressed,
    subject,
    unique_args: extracted.uniqueArgs,
  })
}

// ============================================================================
// Bulk Sending (up to 1,000 personalized Liquid copies)
// ============================================================================

export async function createBulkSend(principal: InfraPrincipal, body: Record<string, unknown>, clusterHeader?: string | null): Promise<Response> {
  const messages = Array.isArray(body.messages) ? body.messages as Array<Record<string, unknown>> : []
  if (messages.length === 0) return apiError(422, { error: 'invalid', field: 'messages', message: 'messages must contain 1 to 1,000 recipients' })
  if (messages.length > 1000) return apiError(422, { error: 'too_many_recipients', field: 'messages', message: 'At most 1,000 messages are allowed per bulk request' })

  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const html = typeof body.html === 'string' && body.html ? body.html : undefined
  const text = typeof body.text === 'string' && body.text ? body.text : undefined
  if (!subject) return apiError(422, { error: 'invalid', field: 'subject', message: 'subject is required' })
  if (!html && !text) return apiError(422, { error: 'invalid', field: 'html', message: 'html or text is required' })

  const tenant = await resolveTenantRow(principal.teamId, body.tenant ? String(body.tenant) : 'default')
  if (!tenant) return apiError(422, { error: 'invalid', field: 'tenant', message: 'Unknown tenant' })
  const cluster = await pickSendingCluster(principal.teamId, clusterHeader, Number(tenant.id))
  if (!cluster) return apiError(403, { error: 'cluster_not_ready', field: 'cluster', message: 'No sending-ready cluster available.' })

  const clusterInfo = await serializeCluster(cluster)
  if (messages.length > Number(clusterInfo.emails_per_day)) {
    return apiError(422, { error: 'too_many_recipients', field: 'messages', message: 'Bulk size exceeds the cluster 24-hour cap.' })
  }

  const rawFrom = typeof body.from === 'string' && body.from.trim() ? body.from.trim() : ''
  const fromAddr = normalizeRecipientList(rawFrom)[0]
  const domainRow = fromAddr
    ? (await sqlRun('SELECT * FROM sender_domains WHERE team_id = ? AND domain = ? AND (status = ? OR dkim_status = ?) LIMIT 1', [principal.teamId, domainOfAddress(fromAddr), 'verified', 'verified']))[0]
    : (await sqlRun('SELECT * FROM sender_domains WHERE team_id = ? AND (status = ? OR dkim_status = ?) LIMIT 1', [principal.teamId, 'verified', 'verified']))[0]
  if (!domainRow) return apiError(403, { error: 'domain_unverified', field: 'from', message: 'Verified sending domain required.' })

  // Validate every recipient upfront before storing anything
  const parsedItems: Array<{ to: string, name: string | null, messageId: string, variables: Record<string, unknown>, headers: Record<string, string>, uniqueArgs: Record<string, unknown> }> = []
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i]!
    const to = typeof m.to === 'string' ? m.to.trim().toLowerCase() : ''
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) {
      return apiError(422, { error: 'invalid', field: `messages[${i}].to`, message: 'Each message.to must be a plain email address' })
    }
    parsedItems.push({
      to,
      name: typeof m.name === 'string' && m.name.trim() ? m.name.trim().slice(0, 160) : null,
      messageId: `${randomUUID()}@${String(domainRow.domain)}`,
      variables: (m.variables && typeof m.variables === 'object' ? m.variables : {}) as Record<string, unknown>,
      headers: filterAllowedHeaders(m.headers),
      uniqueArgs: (m.unique_args && typeof m.unique_args === 'object' ? m.unique_args : {}) as Record<string, unknown>,
    })
  }

  const now = new Date()
  const bulkUuid = randomUUID()
  const resolvedFrom = rawFrom || `hello@${String(domainRow.domain)}`
  const reference = typeof body.reference === 'string' && body.reference.trim() ? body.reference.trim().slice(0, 256) : null

  await sqlRun(
    `INSERT INTO bulk_sends (uuid, team_id, sending_cluster_id, tenant_id, reference, status, from_address, total_messages, released_count, failed_count, template_payload, submitted_at, expires_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      bulkUuid, principal.teamId, Number(cluster.id), Number(tenant.id), reference, 'accepted', resolvedFrom,
      parsedItems.length, 0, 0,
      JSON.stringify({ subject, html, text, reply_to: body.reply_to ?? null, headers: filterAllowedHeaders(body.headers), unique_args: body.unique_args ?? {} }),
      now.toISOString(), new Date(now.getTime() + 86_400_000).toISOString(), now.toISOString(), now.toISOString(),
    ],
  )
  const bulkRow = (await sqlRun('SELECT id FROM bulk_sends WHERE uuid = ? LIMIT 1', [bulkUuid]))[0]!
  const bulkDbId = Number(bulkRow.id)

  for (const item of parsedItems) {
    await sqlRun(
      `INSERT INTO bulk_send_items (uuid, bulk_send_id, recipient, recipient_name, message_id, variables, headers, unique_args, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?, ?)`,
      [randomUUID(), bulkDbId, item.to, item.name, item.messageId, JSON.stringify(item.variables), JSON.stringify(item.headers), JSON.stringify(item.uniqueArgs), 'queued', now.toISOString(), now.toISOString()],
    )
  }

  return apiJson({
    id: bulkUuid,
    reference,
    status: 'accepted',
    cluster_id: String(cluster.uuid),
    total_messages: parsedItems.length,
    released_count: 0,
    failed_count: 0,
    submitted_at: now.toISOString(),
    completed_at: null,
    messages: parsedItems.map(i => ({ to: i.to, message_id: i.messageId })),
  }, 202)
}

export async function listBulkSends(principal: InfraPrincipal, reference?: string | null): Promise<Response> {
  const rows = reference
    ? await sqlRun(
        `SELECT b.*, c.uuid AS cluster_uuid FROM bulk_sends b JOIN sending_clusters c ON c.id = b.sending_cluster_id
          WHERE b.team_id = ? AND b.reference = ? ORDER BY b.submitted_at DESC LIMIT 100`,
        [principal.teamId, reference],
      )
    : await sqlRun(
        `SELECT b.*, c.uuid AS cluster_uuid FROM bulk_sends b JOIN sending_clusters c ON c.id = b.sending_cluster_id
          WHERE b.team_id = ? ORDER BY b.submitted_at DESC LIMIT 100`,
        [principal.teamId],
      )
  return apiJson(rows.map(b => ({
    id: String(b.uuid),
    reference: b.reference ? String(b.reference) : null,
    status: String(b.status),
    cluster_id: String(b.cluster_uuid),
    total_messages: Number(b.total_messages),
    released_count: Number(b.released_count),
    failed_count: Number(b.failed_count),
    submitted_at: String(b.submitted_at),
    completed_at: b.completed_at ? String(b.completed_at) : null,
  })))
}

export async function showBulkSend(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = (await sqlRun(
    `SELECT b.*, c.uuid AS cluster_uuid FROM bulk_sends b JOIN sending_clusters c ON c.id = b.sending_cluster_id
      WHERE b.team_id = ? AND (b.uuid = ? OR CAST(b.id AS TEXT) = ?) LIMIT 1`,
    [principal.teamId, id, id],
  ))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  return apiJson({
    id: String(row.uuid),
    reference: row.reference ? String(row.reference) : null,
    status: String(row.status),
    cluster_id: String(row.cluster_uuid),
    total_messages: Number(row.total_messages),
    released_count: Number(row.released_count),
    failed_count: Number(row.failed_count),
    submitted_at: String(row.submitted_at),
    completed_at: row.completed_at ? String(row.completed_at) : null,
  })
}

/** Drain queued bulk items across active clusters up to available capacity (invoked by scheduler job). */
export async function drainPendingBulkSends(maxPerPass = 200): Promise<{ released: number, failed: number }> {
  const bulks = await sqlRun('SELECT * FROM bulk_sends WHERE status IN (?, ?) ORDER BY submitted_at ASC LIMIT 20', ['accepted', 'processing'])
  let releasedTotal = 0
  let failedTotal = 0
  const now = new Date()

  for (const bulk of bulks) {
    const bulkId = Number(bulk.id)
    const teamId = Number(bulk.team_id)
    const expired = Date.parse(String(bulk.expires_at)) <= now.getTime()
    const tpl = parseJsonField<{ subject: string, html?: string, text?: string, reply_to?: string, headers?: Record<string, string>, unique_args?: Record<string, unknown> }>(bulk.template_payload, { subject: '' })
    const items = await sqlRun('SELECT * FROM bulk_send_items WHERE bulk_send_id = ? AND status = ? ORDER BY id ASC LIMIT ?', [bulkId, 'queued', maxPerPass])

    if (items.length === 0) {
      await sqlRun('UPDATE bulk_sends SET status = ?, completed_at = ?, updated_at = ? WHERE id = ?', ['completed', now.toISOString(), now.toISOString(), bulkId])
      continue
    }

    await sqlRun('UPDATE bulk_sends SET status = ?, updated_at = ? WHERE id = ?', ['processing', now.toISOString(), bulkId])
    const firewall = await loadTeamFirewall(teamId)
    const suppressed = await teamSuppressedSet(teamId, items.map(i => String(i.recipient)))

    let released = 0
    let failed = 0
    for (const item of items) {
      const recipient = String(item.recipient)
      const mergedArgs = { ...(tpl.unique_args ?? {}), ...parseJsonField<Record<string, unknown>>(item.unique_args, {}) }
      const markFailed = async (reason: string) => {
        await sqlRun('UPDATE bulk_send_items SET status = ?, failure_reason = ?, updated_at = ? WHERE id = ?', ['failed', reason, now.toISOString(), Number(item.id)])
        await recordMessageEvent({ teamId, clusterId: Number(bulk.sending_cluster_id), tenantId: Number(bulk.tenant_id), eventType: 'dropped', recipient, sender: String(bulk.from_address), messageId: String(item.message_id), dropReason: reason, uniqueArgs: mergedArgs })
        failed++
      }

      if (expired) { await markFailed('expired'); continue }
      if (suppressed.has(recipient)) { await markFailed('suppressed'); continue }
      const fw = await evaluateEmailFirewall(recipient, { enabledChecks: firewall.enabledChecks, entries: firewall.entries })
      if (!fw.allowed) { await markFailed('firewall'); continue }

      try {
        const vars = { ...parseJsonField<Record<string, unknown>>(item.variables, {}), email: recipient, name: item.recipient_name ?? '' }
        const renderedSubject = renderLiquid(tpl.subject, vars, { escapeHtml: false })
        const renderedHtml = tpl.html ? renderLiquid(tpl.html, vars, { escapeHtml: true }) : undefined
        const renderedText = tpl.text ? renderLiquid(tpl.text, vars, { escapeHtml: false }) : undefined
        const fromEmail = normalizeRecipientList(bulk.from_address)[0] || fallbackAddress()
        await transport({
          from: { name: String(bulk.from_address).replace(/<[^>]+>/, '').trim() || 'CommsHQ', address: fromEmail },
          to: [recipient],
          cc: [],
          bcc: [],
          replyTo: tpl.reply_to ? [renderLiquid(tpl.reply_to, vars, { escapeHtml: false })] : [],
          subject: renderedSubject,
          html: renderedHtml,
          text: renderedText,
          headers: { 'X-CommsHQ-Message': String(item.message_id), ...(tpl.headers ?? {}), ...parseJsonField<Record<string, string>>(item.headers, {}) },
          tag: 'marketing',
        })
        await sqlRun('UPDATE bulk_send_items SET status = ?, updated_at = ? WHERE id = ?', ['released', now.toISOString(), Number(item.id)])
        await recordMessageEvent({ teamId, clusterId: Number(bulk.sending_cluster_id), tenantId: Number(bulk.tenant_id), eventType: 'processed', recipient, sender: fromEmail, subject: renderedSubject, messageId: String(item.message_id), uniqueArgs: mergedArgs })
        released++
      }
      catch {
        await markFailed('render_failed')
      }
    }

    releasedTotal += released
    failedTotal += failed
    const remaining = Number((await sqlRun('SELECT COUNT(*) AS cnt FROM bulk_send_items WHERE bulk_send_id = ? AND status = ?', [bulkId, 'queued']))[0]?.cnt ?? 0)
    await sqlRun(
      'UPDATE bulk_sends SET released_count = released_count + ?, failed_count = failed_count + ?, status = ?, completed_at = ?, updated_at = ? WHERE id = ?',
      [released, failed, remaining === 0 ? 'completed' : 'processing', remaining === 0 ? now.toISOString() : null, now.toISOString(), bulkId],
    )
  }

  return { released: releasedTotal, failed: failedTotal }
}

// ============================================================================
// HTTP Inject (`POST /api/inject/v1` with HTTP Basic SMTP credentials)
// ============================================================================

export async function handleHttpInject(request: Request, body: Record<string, unknown>): Promise<Response> {
  const auth = request.headers.get('authorization') ?? ''
  if (!auth.startsWith('Basic ')) return apiError(401, { error: 'unauthorized', message: 'HTTP Basic with SMTP credentials required' })
  const decoded = Buffer.from(auth.slice(6), 'base64').toString('utf8')
  const colon = decoded.indexOf(':')
  if (colon <= 0) return apiError(401, { error: 'unauthorized', message: 'Invalid Basic credentials' })
  const username = decoded.slice(0, colon)
  const password = decoded.slice(colon + 1)

  const cred = (await sqlRun(
    `SELECT c.*, cl.uuid AS cluster_uuid, t.uuid AS team_uuid, t.kyc_status, t.suspended_at, t.has_payment_method, tn.slug AS tenant_slug
       FROM cluster_smtp_credentials c
       JOIN sending_clusters cl ON cl.id = c.sending_cluster_id
       JOIN teams t ON t.id = c.team_id
       LEFT JOIN tenants tn ON tn.id = c.tenant_id
      WHERE c.username = ? AND c.enabled = ? LIMIT 1`,
    [username, true],
  ))[0]
  if (!cred || !verifySmtpPassword(password, String(cred.password_hash))) {
    return apiError(401, { error: 'unauthorized', message: 'Invalid SMTP credentials' })
  }

  const principal: InfraPrincipal = {
    teamId: Number(cred.team_id),
    teamUuid: String(cred.team_uuid),
    teamSuspended: Boolean(cred.suspended_at),
    kycStatus: String(cred.kyc_status ?? 'approved') as InfraPrincipal['kycStatus'],
    hasPaymentMethod: Boolean(cred.has_payment_method),
    scope: 'send_only',
    isAdmin: false,
    userId: null,
    userEmail: null,
    keyId: String(cred.uuid),
    tenantId: cred.tenant_id ? Number(cred.tenant_id) : null,
    channel: 'api',
  }

  const content = (body.content && typeof body.content === 'object' ? body.content : {}) as Record<string, unknown>
  const headers = (content.headers && typeof content.headers === 'object' ? content.headers : {}) as Record<string, string>
  const recipients = normalizeRecipientList(body.recipients)
  const res = await composeAndQueueEmail(principal, {
    from: body.envelope_sender ?? headers.From,
    to: recipients,
    subject: headers.Subject ?? 'No Subject',
    text: content.text_body,
    html: content.html_body,
    headers,
    tenant: cred.tenant_slug ? String(cred.tenant_slug) : 'default',
    attachments: Array.isArray(content.attachments)
      ? content.attachments.map((a: Record<string, unknown>) => ({ filename: a.file_name ?? a.filename, content_type: a.content_type, content: a.data ?? a.content }))
      : undefined,
  }, { clusterId: String(cred.cluster_uuid) })

  if (res.ok) {
    return apiJson({ success_count: recipients.length, fail_count: 0, failed_recipients: [], errors: [] })
  }
  const errPayload = await res.json().catch(() => ({ error: 'inject_failed' })) as Record<string, unknown>
  return apiJson({ success_count: 0, fail_count: recipients.length, failed_recipients: recipients, errors: [String(errPayload.message ?? errPayload.error ?? 'inject_failed')] }, res.status)
}

// ============================================================================
// Firewall, Suppressions, Outbound Retention, Outbound Messages & Abuse
// ============================================================================

export async function getFirewall(principal: InfraPrincipal): Promise<Response> {
  const fw = await loadTeamFirewall(principal.teamId)
  return apiJson({ enabled_checks: fw.enabledChecks, available_checks: AVAILABLE_FIREWALL_CHECKS, entries: fw.entries })
}

export async function updateFirewall(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.firewall && typeof body.firewall === 'object' ? body.firewall : body) as Record<string, unknown>
  const raw = Array.isArray(input.enabled_checks) ? input.enabled_checks.map(String) : []
  const valid = new Set<string>(AVAILABLE_FIREWALL_CHECKS)
  const unknown = raw.filter(c => !valid.has(c))
  if (unknown.length > 0) return apiError(422, { error: 'invalid', field: 'enabled_checks', message: `Unknown firewall check(s): ${unknown.join(', ')}` })

  const deduped = [...new Set(raw)]
  const now = new Date().toISOString()
  const existing = (await sqlRun('SELECT id FROM email_firewall_configs WHERE team_id = ? LIMIT 1', [principal.teamId]))[0]
  if (existing) {
    await sqlRun(`UPDATE email_firewall_configs SET enabled_checks = ${JSON_PARAM}, updated_at = ? WHERE id = ?`, [JSON.stringify(deduped), now, Number(existing.id)])
  }
  else {
    await sqlRun(`INSERT INTO email_firewall_configs (uuid, team_id, enabled_checks, created_at, updated_at) VALUES (?, ?, ${JSON_PARAM}, ?, ?)`, [randomUUID(), principal.teamId, JSON.stringify(deduped), now, now])
  }
  return getFirewall(principal)
}

export async function addFirewallEntry(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.firewall_entry && typeof body.firewall_entry === 'object' ? body.firewall_entry : body) as Record<string, unknown>
  const list = String(input.list ?? '').toLowerCase()
  const value = String(input.value ?? '').trim().toLowerCase()
  if ((list !== 'allow' && list !== 'deny') || !value) {
    return validationErrors(['list must be allow or deny, and value is required'])
  }
  const now = new Date().toISOString()
  const uuid = randomUUID()
  await sqlRun(
    'INSERT INTO email_firewall_entries (uuid, team_id, list, value, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [uuid, principal.teamId, list, value, now, now],
  )
  return apiJson({ id: uuid, list, value, created_at: now }, 201)
}

export async function deleteFirewallEntry(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = (await sqlRun('SELECT id, uuid FROM email_firewall_entries WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, id, id]))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  await sqlRun('DELETE FROM email_firewall_entries WHERE id = ?', [Number(row.id)])
  return apiJson({ deleted: true, id: String(row.uuid) })
}

export async function listSuppressions(principal: InfraPrincipal, query: URLSearchParams): Promise<Response> {
  const limit = Math.max(1, Math.min(1000, Number(query.get('limit') || 100)))
  const after = query.get('after')
  const emailFilter = query.get('email')
  const canonical = emailFilter ? (canonicalizePlusAddress(emailFilter)?.canonical ?? emailFilter.trim().toLowerCase()) : null

  const clauses = ['team_id = ?', 'channel = ?', 'lifted_at IS NULL']
  const params: unknown[] = [principal.teamId, 'email']
  if (canonical) { clauses.push('recipient = ?'); params.push(canonical) }
  if (after && /^\d+$/.test(after)) { clauses.push('id > ?'); params.push(Number(after)) }
  params.push(limit)

  const rows = await sqlRun(`SELECT id, uuid, recipient, reason, source, created_at FROM communication_suppressions WHERE ${clauses.join(' AND ')} ORDER BY id ASC LIMIT ?`, params)
  return apiJson(rows.map(r => ({
    id: String(r.uuid ?? r.id),
    cursor_id: Number(r.id),
    email: String(r.recipient),
    reason: String(r.reason ?? 'manual'),
    tenant: 'default',
    created_at: String(r.created_at),
  })))
}

export async function addSuppression(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.suppression && typeof body.suppression === 'object' ? body.suppression : body) as Record<string, unknown>
  const parsed = canonicalizePlusAddress(String(input.email ?? ''))
  if (!parsed) return apiError(422, { error: 'invalid', field: 'email', message: 'Valid email is required' })
  await ensureSuppressed({ teamId: principal.teamId, channel: 'email', recipient: parsed.canonical, reason: 'manual', source: 'api' })
  const row = (await sqlRun('SELECT id, uuid, recipient, reason, created_at FROM communication_suppressions WHERE team_id = ? AND channel = ? AND recipient = ? LIMIT 1', [principal.teamId, 'email', parsed.canonical]))[0]
  return apiJson({ id: String(row?.uuid ?? row?.id), email: parsed.canonical, reason: String(row?.reason ?? 'manual'), tenant: 'default', created_at: String(row?.created_at ?? new Date().toISOString()) }, 201)
}

export async function importSuppressions(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const validReasons = new Set(['bounce', 'spamreport', 'unsubscribe', 'manual'])
  const defaultReason = String(body.reason ?? 'manual').toLowerCase()
  if (!validReasons.has(defaultReason)) return apiError(422, { error: 'invalid_reason', field: 'reason', message: 'reason must be bounce, spamreport, unsubscribe, or manual' })

  const normalizeReason = (raw: string | undefined): 'bounce' | 'complaint' | 'unsubscribe' | 'manual' => {
    const r = String(raw ?? '').trim().toLowerCase()
    if (r.includes('bounce') || r.includes('invalid')) return 'bounce'
    if (r.includes('spam') || r.includes('complaint')) return 'complaint'
    if (r.includes('unsub')) return 'unsubscribe'
    if (defaultReason === 'bounce') return 'bounce'
    if (defaultReason === 'spamreport') return 'complaint'
    if (defaultReason === 'unsubscribe') return 'unsubscribe'
    return 'manual'
  }

  const entries: Array<{ email: string, reason: 'bounce' | 'complaint' | 'unsubscribe' | 'manual' }> = []
  if (Array.isArray(body.emails)) {
    for (const e of body.emails.slice(0, 10_000)) entries.push({ email: String(e), reason: normalizeReason(defaultReason) })
  }
  else if (typeof body.csv === 'string') {
    const lines = body.csv.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    const header = lines[0]?.toLowerCase().split(',').map(c => c.trim()) ?? []
    const emailIdx = header.findIndex(c => ['email', 'address', 'recipient'].includes(c))
    const reasonIdx = header.findIndex(c => c === 'reason')
    const start = emailIdx >= 0 ? 1 : 0
    for (const line of lines.slice(start, start + 10_000)) {
      const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''))
      entries.push({ email: cols[emailIdx >= 0 ? emailIdx : 0] ?? '', reason: normalizeReason(reasonIdx >= 0 ? cols[reasonIdx] : defaultReason) })
    }
  }

  let imported = 0
  let existing = 0
  let invalid = 0
  for (const item of entries) {
    const parsed = canonicalizePlusAddress(item.email)
    if (!parsed) { invalid++; continue }
    const found = await sqlRun('SELECT id FROM communication_suppressions WHERE team_id = ? AND channel = ? AND recipient = ? AND lifted_at IS NULL LIMIT 1', [principal.teamId, 'email', parsed.canonical])
    if (found.length > 0) { existing++; continue }
    await ensureSuppressed({ teamId: principal.teamId, channel: 'email', recipient: parsed.canonical, reason: item.reason, source: 'import' })
    imported++
  }
  return apiJson({ imported, existing, invalid })
}

export async function bulkDeleteSuppressions(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const emails = Array.isArray(body.emails) ? body.emails.slice(0, 10_000).map(e => canonicalizePlusAddress(String(e))?.canonical).filter((v): v is string => Boolean(v)) : []
  const reason = typeof body.reason === 'string' && body.reason.trim() ? body.reason.trim().toLowerCase() : null
  const before = typeof body.before === 'string' && body.before.trim() ? body.before.trim() : null
  if (emails.length === 0 && !reason) return validationErrors(['Provide at least emails or reason'])

  const clauses = ['team_id = ?', 'channel = ?', 'lifted_at IS NULL']
  const params: unknown[] = [principal.teamId, 'email']
  if (emails.length > 0) {
    clauses.push(`recipient IN (${emails.map(() => '?').join(', ')})`)
    params.push(...emails)
  }
  if (reason) {
    clauses.push('reason = ?')
    params.push(reason === 'spamreport' ? 'complaint' : reason)
  }
  if (before) {
    clauses.push('created_at <= ?')
    params.push(before)
  }

  const rows = await sqlRun(`SELECT id FROM communication_suppressions WHERE ${clauses.join(' AND ')} LIMIT 10001`, params)
  const more = rows.length > 10_000
  const toLift = rows.slice(0, 10_000).map(r => Number(r.id))
  const now = new Date().toISOString()
  if (toLift.length > 0) {
    await sqlRun(`UPDATE communication_suppressions SET lifted_at = ?, updated_at = ? WHERE id IN (${toLift.map(() => '?').join(', ')})`, [now, now, ...toLift])
    await recordAccessLog(principal, 'suppression_bulk_remove', `${toLift.length} addresses`, { reason, before })
  }
  return apiJson({ deleted: toLift.length, more })
}

export async function deleteSuppression(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = (await sqlRun(
    'SELECT id, uuid, recipient FROM communication_suppressions WHERE team_id = ? AND channel = ? AND lifted_at IS NULL AND (uuid = ? OR CAST(id AS TEXT) = ? OR recipient = ?) LIMIT 1',
    [principal.teamId, 'email', id, id, id.toLowerCase()],
  ))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  const now = new Date().toISOString()
  await sqlRun('UPDATE communication_suppressions SET lifted_at = ?, updated_at = ? WHERE id = ?', [now, now, Number(row.id)])
  await recordAccessLog(principal, 'suppression_remove', String(row.recipient), { suppression_id: String(row.uuid ?? row.id) })
  return apiJson({ deleted: true, id: String(row.uuid ?? row.id), email: String(row.recipient) })
}

export async function getOutboundRetention(principal: InfraPrincipal): Promise<Response> {
  const row = (await sqlRun('SELECT outbound_retention_days FROM teams WHERE id = ? LIMIT 1', [principal.teamId]))[0]
  return apiJson({ retention_days: Number(row?.outbound_retention_days ?? 0), options: OUTBOUND_RETENTION_OPTIONS })
}

export async function updateOutboundRetention(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.team && typeof body.team === 'object' ? body.team : body) as Record<string, unknown>
  const days = Number(input.outbound_retention_days)
  if (!VALID_RETENTION_DAYS.has(days)) {
    return apiError(422, { error: 'invalid', field: 'outbound_retention_days', message: `Must be one of: ${[...VALID_RETENTION_DAYS].join(', ')}` })
  }
  await sqlRun('UPDATE teams SET outbound_retention_days = ?, updated_at = ? WHERE id = ?', [days, new Date().toISOString(), principal.teamId])
  return getOutboundRetention(principal)
}

export async function listOutboundMessages(principal: InfraPrincipal, query: URLSearchParams): Promise<Response> {
  const limit = Math.max(1, Math.min(200, Number(query.get('limit') || 100)))
  const q = query.get('q')?.trim().toLowerCase()
  const rows = await sqlRun(
    `SELECT o.*, c.uuid AS cluster_uuid, t.uuid AS tenant_uuid
       FROM outbound_messages o
       LEFT JOIN sending_clusters c ON c.id = o.sending_cluster_id
       LEFT JOIN tenants t ON t.id = o.tenant_id
      WHERE o.team_id = ? AND o.expires_at > ? ORDER BY o.created_at DESC LIMIT ?`,
    [principal.teamId, new Date().toISOString(), limit],
  )
  const filtered = q
    ? rows.filter(r => `${r.message_id} ${r.subject} ${r.from_address} ${r.to_addresses}`.toLowerCase().includes(q))
    : rows
  return apiJson(filtered.map(r => ({
    id: String(r.uuid),
    message_id: String(r.message_id),
    from: String(r.from_address),
    to: parseJsonField<string[]>(r.to_addresses, []),
    cc: parseJsonField<string[]>(r.cc_addresses, []),
    bcc: parseJsonField<string[]>(r.bcc_addresses, []),
    subject: String(r.subject),
    source: String(r.source),
    sandbox: Boolean(r.sandbox),
    bytesize: Number(r.bytesize),
    retention_days: Number(r.retention_days),
    cluster_id: r.cluster_uuid ? String(r.cluster_uuid) : null,
    tenant_id: r.tenant_uuid ? String(r.tenant_uuid) : null,
    created_at: String(r.created_at),
    expires_at: String(r.expires_at),
  })))
}

export async function showOutboundMessage(principal: InfraPrincipal, id: string, raw = false): Promise<Response> {
  const row = (await sqlRun('SELECT * FROM outbound_messages WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, id, id]))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  await recordAccessLog(principal, 'outbound_read', String(row.uuid), { raw })
  if (raw) {
    if (!row.raw_eml || Date.parse(String(row.expires_at)) <= Date.now()) {
      return apiError(410, { error: 'expired', message: 'Stored copy is no longer available' })
    }
    return new Response(String(row.raw_eml), {
      status: 200,
      headers: { 'content-type': 'message/rfc822', 'content-disposition': `attachment; filename="${String(row.uuid)}.eml"` },
    })
  }
  return apiJson({
    id: String(row.uuid),
    message_id: String(row.message_id),
    from: String(row.from_address),
    to: parseJsonField<string[]>(row.to_addresses, []),
    cc: parseJsonField<string[]>(row.cc_addresses, []),
    bcc: parseJsonField<string[]>(row.bcc_addresses, []),
    subject: String(row.subject),
    source: String(row.source),
    sandbox: Boolean(row.sandbox),
    bytesize: Number(row.bytesize),
    retention_days: Number(row.retention_days),
    created_at: String(row.created_at),
    expires_at: String(row.expires_at),
    text: row.text_body ? String(row.text_body) : '',
    html: row.html_body ? String(row.html_body) : '',
    attachments: parseJsonField(row.attachments_meta, []),
  })
}

export async function submitPublicAbuseReport(body: Record<string, unknown>, domainToken?: string): Promise<Response> {
  const reporterEmail = typeof body.reporter_email === 'string' ? body.reporter_email.trim().toLowerCase() : String(body.email ?? '').trim().toLowerCase()
  const description = typeof body.description === 'string'
    ? body.description.trim()
    : typeof body.details === 'string'
      ? body.details.trim()
      : String(body.what_happened ?? '').trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail) || !description) {
    return validationErrors(['reporter_email and description are required'])
  }
  const domainRow = domainToken
    ? (await sqlRun('SELECT id, team_id, domain FROM sender_domains WHERE uuid = ? LIMIT 1', [domainToken]))[0]
    : null
  const fromAddr = body.from_address ?? body.sender_email
  const now = new Date().toISOString()
  const uuid = randomUUID()
  await sqlRun(
    `INSERT INTO abuse_reports (uuid, team_id, sender_domain_id, reporter_email, from_address, message_id, description, original_headers, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, domainRow?.team_id ?? null, domainRow?.id ?? null, reporterEmail, fromAddr ? String(fromAddr).slice(0, 254) : null, body.message_id ? String(body.message_id).slice(0, 255) : null, description, body.original_headers ? String(body.original_headers) : null, 'open', now, now],
  )
  return apiJson({ id: uuid, status: 'open', message: 'Thank you. Our abuse team will review this report promptly.' }, 201)
}
