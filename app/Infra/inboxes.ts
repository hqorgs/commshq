import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { resolveMx } from 'node:dns/promises'
import process from 'node:process'
import { config } from '@stacksjs/config'
import { seal, unseal } from '../Hq/sealed'
import { fallbackAddress, transport } from '../Hq/service'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { ensureDefaultTenant, type InfraPrincipal, parseJsonField } from './auth'
import { resolveTenantRow } from './clusters'
import { apiError, apiJson, validationErrors } from './errors'
import { maskSupportPii, parseDmarcRuaReport } from './primitives'
import { composeAndQueueEmail } from './sending'

/**
 * Email Receiving, Agent Inboxes, Conversation Threads, One-Call Threaded Reply,
 * Live SSE Stream, Spam/Virus/Auth scanning, Forwarding with DKIM Re-sign + Loop
 * Protection, and automatic DMARC RUA report ingestion.
 */

const INBOUND_HOST = process.env.COMMSHQ_INBOUND_HOST || 'inbound.commshq.org'
const RESERVED_LOCALS = new Set(['abuse', 'admin', 'hostmaster', 'mailer-daemon', 'postmaster', 'root', 'security', 'webmaster'])
const MAX_INBOX_STORAGE_BYTES = 2 * 1024 * 1024 * 1024 // 2 GiB
const MAX_WEBHOOK_INLINE_ATTACHMENT_BYTES = 4 * 1024 * 1024 // 4 MiB

type SseListener = (event: { event: string, data: unknown }) => void
const inboxSubscribers = new Map<string, Set<SseListener>>()

function publishInboxEvent(inboxUuid: string, event: string, data: unknown) {
  const subs = inboxSubscribers.get(inboxUuid)
  if (!subs || subs.size === 0) return
  for (const fn of subs) {
    try { fn({ event, data }) }
    catch { /* ignore broken client */ }
  }
}

function appKey(): string {
  return String(config.app?.key || process.env.APP_KEY || 'commshq-dev-key')
}

function isPrivateWebhookUrl(url: string): boolean {
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return true
    const host = u.hostname.toLowerCase()
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local')) {
      return process.env.NODE_ENV === 'production'
    }
    return /^(?:10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host)
  }
  catch {
    return true
  }
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function extractPlusTag(address: string): { baseLocal: string, plusTag: string | null, domain: string } {
  const clean = address.trim().toLowerCase()
  const at = clean.lastIndexOf('@')
  const local = at > 0 ? clean.slice(0, at) : clean
  const domain = at > 0 ? clean.slice(at + 1) : ''
  const plus = local.indexOf('+')
  if (plus > 0) {
    return { baseLocal: local.slice(0, plus), plusTag: local.slice(plus + 1), domain }
  }
  return { baseLocal: local, plusTag: null, domain }
}

function computeThreadKey(input: { messageId?: string | null, inReplyTo?: string | null, references?: string | null, subject: string, fromAddress: string }): string {
  const refs = String(input.references ?? '').trim().split(/\s+/).filter(Boolean)
  if (refs.length > 0) return refs[0]!.replace(/[<>]/g, '').slice(0, 200)
  if (input.inReplyTo) return input.inReplyTo.trim().replace(/[<>]/g, '').slice(0, 200)
  const normSubj = input.subject.replace(/^(?:(?:re|fwd|fw)\s*:\s*)+/i, '').trim().toLowerCase()
  if (normSubj) return `subj:${normSubj.slice(0, 120)}:${input.fromAddress.toLowerCase()}`
  return (input.messageId || randomUUID()).replace(/[<>]/g, '').slice(0, 200)
}

function serializeInbox(row: Record<string, unknown>, options: { includeSecret?: boolean, rawSecret?: string } = {}) {
  const out: Record<string, unknown> = {
    id: String(row.uuid),
    name: String(row.name),
    local_part: String(row.local_part),
    host: String(row.host),
    address: String(row.address),
    domain_id: row.sender_domain_uuid ? String(row.sender_domain_uuid) : null,
    tenant_id: row.tenant_uuid ? String(row.tenant_uuid) : null,
    mx_status: String(row.mx_status ?? 'not_required'),
    mx_target: row.mx_target ? String(row.mx_target) : INBOUND_HOST,
    webhook_url: row.webhook_url ? String(row.webhook_url) : null,
    webhook_format: String(row.webhook_format ?? 'json'),
    forward_to: row.forward_to ? String(row.forward_to) : null,
    spam_policy: String(row.spam_policy ?? 'deliver'),
    retention_hours: Number(row.retention_hours ?? 168),
    stored_bytes: Number(row.stored_bytes ?? 0),
    disabled: Boolean(row.disabled_at),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  }
  if (options.includeSecret) {
    out.webhook_secret = options.rawSecret ?? (row.webhook_secret_sealed ? unseal(String(row.webhook_secret_sealed), appKey()) : null)
  }
  return out
}

async function findInboxRow(teamId: number, inboxParam: string) {
  const rows = await sqlRun(
    `SELECT i.*, t.uuid AS tenant_uuid, d.uuid AS sender_domain_uuid
       FROM inboxes i
       LEFT JOIN tenants t ON t.id = i.tenant_id
       LEFT JOIN sender_domains d ON d.id = i.sender_domain_id
      WHERE i.team_id = ? AND (i.uuid = ? OR CAST(i.id AS TEXT) = ?) LIMIT 1`,
    [teamId, inboxParam, inboxParam],
  )
  return rows[0] ?? null
}

// ============================================================================
// Inbox CRUD + MX verification
// ============================================================================

export async function listInboxes(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    `SELECT i.*, t.uuid AS tenant_uuid, d.uuid AS sender_domain_uuid
       FROM inboxes i
       LEFT JOIN tenants t ON t.id = i.tenant_id
       LEFT JOIN sender_domains d ON d.id = i.sender_domain_id
      WHERE i.team_id = ? AND i.disabled_at IS NULL
      ORDER BY i.created_at DESC`,
    [principal.teamId],
  )
  return apiJson({ inboxes: rows.map(r => serializeInbox(r)) })
}

export async function showInbox(principal: InfraPrincipal, inboxId: string): Promise<Response> {
  const row = await findInboxRow(principal.teamId, inboxId)
  if (!row || row.disabled_at) return apiError(404, { error: 'Not found' })
  return apiJson({ inbox: serializeInbox(row, { includeSecret: principal.isAdmin }) })
}

export async function createInbox(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const rawName = String(body.name ?? '').trim().toLowerCase()
  const rawLocal = String(body.local_part ?? rawName).trim().toLowerCase()
  const domainParam = body.domain_id || body.sending_domain_id ? String(body.domain_id ?? body.sending_domain_id) : null
  const webhookUrl = body.webhook_url ? String(body.webhook_url).trim() : null
  const webhookFormat = body.webhook_format === 'sendgrid_parse' ? 'sendgrid_parse' : 'json'
  const forwardTo = body.forward_to ? String(body.forward_to).trim().toLowerCase() : null
  const spamPolicy = body.spam_policy === 'hold_suspect' ? 'hold_suspect' : 'deliver'
  const errors: string[] = []

  let host = INBOUND_HOST
  let senderDomainId: number | null = null
  let mxStatus: 'not_required' | 'pending' = 'not_required'

  if (domainParam) {
    const domRow = (await sqlRun('SELECT id, domain FROM sender_domains WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ? OR domain = ?) LIMIT 1', [principal.teamId, domainParam, domainParam, domainParam.toLowerCase()]))[0]
    if (!domRow) return apiError(404, { error: 'not_found', field: 'domain_id', message: 'Sending domain not found.' })
    senderDomainId = Number(domRow.id)
    host = String(domRow.domain).toLowerCase()
    mxStatus = 'pending'
    if (rawLocal !== '*' && !/^[a-z0-9][a-z0-9._-]{0,62}$/.test(rawLocal)) {
      errors.push('local_part must be * or a valid mailbox local part')
    }
  }
  else {
    if (!/^[a-z0-9][a-z0-9._-]{1,62}$/.test(rawLocal)) {
      errors.push('local_part must be 2 to 63 lowercase letters, digits, dots, underscores, or hyphens')
    }
    if (RESERVED_LOCALS.has(rawLocal)) {
      errors.push(`local_part '${rawLocal}' is reserved`)
    }
  }

  if (webhookUrl && isPrivateWebhookUrl(webhookUrl)) {
    errors.push('webhook_url must be a valid public HTTP(S) URL')
  }
  if (forwardTo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forwardTo)) {
    errors.push('forward_to must be a valid email address')
  }
  if (errors.length > 0) return validationErrors(errors)

  const address = `${rawLocal}@${host}`
  const existing = (await sqlRun('SELECT id FROM inboxes WHERE address = ? AND disabled_at IS NULL LIMIT 1', [address]))[0]
  if (existing) {
    return apiError(409, { error: 'conflict', field: 'local_part', message: `Inbox address ${address} is already taken.` })
  }

  const tenant = body.tenant_id ? await resolveTenantRow(principal.teamId, String(body.tenant_id)) : await ensureDefaultTenant(principal.teamId)
  const rawSecret = `whsec_${randomBytes(24).toString('base64url')}`
  const uuid = randomUUID()
  const now = new Date().toISOString()

  await sqlRun(
    `INSERT INTO inboxes (uuid, team_id, tenant_id, sender_domain_id, name, local_part, host, address, mx_status, mx_target, webhook_url, webhook_format, webhook_secret_sealed, forward_to, spam_policy, retention_hours, stored_bytes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, tenant?.id ?? null, senderDomainId, rawName || rawLocal, rawLocal, host, address, mxStatus, INBOUND_HOST, webhookUrl, webhookFormat, seal(rawSecret, appKey()), forwardTo, spamPolicy, 168, 0, now, now],
  )
  const created = await findInboxRow(principal.teamId, uuid)
  return apiJson({ inbox: serializeInbox(created!, { includeSecret: true, rawSecret }) }, 201)
}

export async function updateInbox(principal: InfraPrincipal, inboxId: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findInboxRow(principal.teamId, inboxId)
  if (!row || row.disabled_at) return apiError(404, { error: 'Not found' })
  const sets: string[] = []
  const params: unknown[] = []
  if (body.name !== undefined) { sets.push('name = ?'); params.push(String(body.name).trim().slice(0, 120)) }
  if (body.webhook_url !== undefined) {
    const val = body.webhook_url ? String(body.webhook_url).trim() : null
    if (val && isPrivateWebhookUrl(val)) return validationErrors(['webhook_url must be a valid public HTTP(S) URL'])
    sets.push('webhook_url = ?'); params.push(val)
  }
  if (body.webhook_format !== undefined) {
    if (body.webhook_format !== 'json' && body.webhook_format !== 'sendgrid_parse') return validationErrors(['webhook_format must be json or sendgrid_parse'])
    sets.push('webhook_format = ?'); params.push(body.webhook_format)
  }
  if (body.forward_to !== undefined) {
    const val = body.forward_to ? String(body.forward_to).trim().toLowerCase() : null
    if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return validationErrors(['forward_to must be a valid email address'])
    sets.push('forward_to = ?'); params.push(val)
  }
  if (body.spam_policy !== undefined) {
    if (body.spam_policy !== 'deliver' && body.spam_policy !== 'hold_suspect') return validationErrors(['spam_policy must be deliver or hold_suspect'])
    sets.push('spam_policy = ?'); params.push(body.spam_policy)
  }
  if (sets.length > 0) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString(), row.id)
    await sqlRun(`UPDATE inboxes SET ${sets.join(', ')} WHERE id = ?`, params)
  }
  const updated = await findInboxRow(principal.teamId, inboxId)
  return apiJson({ inbox: serializeInbox(updated!, { includeSecret: principal.isAdmin }) })
}

export async function deleteInbox(principal: InfraPrincipal, inboxId: string): Promise<Response> {
  const row = await findInboxRow(principal.teamId, inboxId)
  if (!row || row.disabled_at) return apiError(404, { error: 'Not found' })
  const now = new Date().toISOString()
  await sqlRun('UPDATE inboxes SET disabled_at = ?, updated_at = ? WHERE id = ?', [now, now, row.id])
  return apiJson({ deleted: true, id: String(row.uuid) })
}

export async function verifyInboxMx(principal: InfraPrincipal, inboxId: string): Promise<Response> {
  const row = await findInboxRow(principal.teamId, inboxId)
  if (!row || row.disabled_at) return apiError(404, { error: 'Not found' })
  const host = String(row.host)
  if (host === INBOUND_HOST) {
    return apiJson({ inbox: serializeInbox(row), mx_verified: true, mx_records: [{ exchange: INBOUND_HOST, priority: 10 }] })
  }
  const mxRecords = await resolveMx(host).catch(() => [] as Array<{ exchange: string, priority: number }>)
  const target = String(row.mx_target || INBOUND_HOST).toLowerCase()
  const verified = mxRecords.some(r => r.exchange.toLowerCase().replace(/\.$/, '') === target)
  const nextStatus = verified ? 'verified' : 'failed'
  await sqlRun('UPDATE inboxes SET mx_status = ?, updated_at = ? WHERE id = ?', [nextStatus, new Date().toISOString(), row.id])
  const updated = await findInboxRow(principal.teamId, inboxId)
  return apiJson({
    inbox: serializeInbox(updated!),
    mx_verified: verified,
    expected_mx: { priority: 10, target },
    mx_records: mxRecords,
  })
}

// ============================================================================
// Inbound Receive Pipeline (SMTP / webhook / test injection)
// ============================================================================

export interface InboundReceiveInput {
  to: string
  from: string
  fromName?: string | null
  subject?: string
  text?: string
  html?: string
  messageId?: string
  inReplyTo?: string
  references?: string
  headers?: Record<string, string>
  envelope?: Record<string, unknown>
  authentication?: Record<string, unknown>
  rawEml?: string
  attachments?: Array<{ filename: string, contentType: string, contentBase64: string, contentId?: string, disposition?: 'inline' | 'attachment' }>
  spamScore?: number
  spamReasons?: string[]
  virusDetected?: boolean
}

export async function receiveInboundEmail(input: InboundReceiveInput, options: { teamId?: number, inboxId?: string } = {}): Promise<{
  accepted: boolean
  rejectedReason?: string
  messageId?: string
  inboxUuid?: string
  threadUuid?: string
  dmarcParsed?: boolean
}> {
  const { baseLocal, plusTag, domain } = extractPlusTag(input.to)
  let inboxRow: Record<string, unknown> | undefined

  if (options.inboxId && options.teamId) {
    inboxRow = (await findInboxRow(options.teamId, options.inboxId)) ?? undefined
  }
  else {
    const exactAddr = `${baseLocal}@${domain}`
    const catchAllAddr = `*@${domain}`
    const candidates = await sqlRun(
      'SELECT * FROM inboxes WHERE disabled_at IS NULL AND (address = ? OR address = ?) ORDER BY CASE WHEN address = ? THEN 0 ELSE 1 END LIMIT 1',
      [exactAddr, catchAllAddr, exactAddr],
    )
    inboxRow = candidates[0]
  }

  if (!inboxRow) {
    return { accepted: false, rejectedReason: 'inbox_not_found' }
  }

  const teamId = Number(inboxRow.team_id)
  const inboxId = Number(inboxRow.id)
  const inboxUuid = String(inboxRow.uuid)

  // Virus check -> reject before storing
  if (input.virusDetected) {
    return { accepted: false, rejectedReason: 'virus_detected' }
  }

  const headers = input.headers ?? {}
  const lowerHeaders: Record<string, string> = {}
  for (const [k, v] of Object.entries(headers)) lowerHeaders[k.toLowerCase()] = v

  // Loop protection: detect X-CommsHQ-Forward-Loop or Delivered-To match
  const isLoop = Boolean(lowerHeaders['x-commshq-forward-loop'] || lowerHeaders['x-capsule-forward-loop'])
    || (inboxRow.forward_to && lowerHeaders['delivered-to']?.toLowerCase().includes(String(inboxRow.forward_to).toLowerCase()))

  // Heuristic spam scoring when not provided
  const textBody = input.text ?? (input.html ? htmlToPlainText(input.html) : '')
  const htmlBody = input.html ?? ''
  const subject = input.subject?.trim() || '(no subject)'
  let score = input.spamScore ?? 0
  const reasons: string[] = [...(input.spamReasons ?? [])]
  if (score === 0) {
    const combined = `${subject} ${textBody}`.toLowerCase()
    if (/viagra|cialis|crypto giveaway|wire transfer urgent|nigerian prince/.test(combined)) {
      score += 6.5
      reasons.push('suspicious_content')
    }
    if (input.authentication?.spf === 'fail') { score += 2.5; reasons.push('spf_fail') }
    if (input.authentication?.dmarc === 'fail') { score += 3.0; reasons.push('dmarc_fail') }
  }
  const spamStatus: 'clean' | 'suspect' = score >= 5 ? 'suspect' : 'clean'
  const spamVerdict = { status: spamStatus, score, why: reasons[0] ?? null, reasons }
  const virusVerdict = { status: 'clean', why: null }

  // Enforce 2 GiB per-inbox storage cap (evict oldest messages if needed)
  const rawEml = input.rawEml ?? `From: ${input.from}\r\nTo: ${input.to}\r\nSubject: ${subject}\r\n\r\n${textBody}`
  const msgBytes = Buffer.byteLength(rawEml, 'utf8')
  const currentStored = Number(inboxRow.stored_bytes ?? 0)
  if (currentStored + msgBytes > MAX_INBOX_STORAGE_BYTES) {
    const oldest = await sqlRun('SELECT id, bytesize FROM inbound_messages WHERE inbox_id = ? ORDER BY received_at ASC LIMIT 50', [inboxId])
    let freed = 0
    for (const old of oldest) {
      await sqlRun('DELETE FROM inbound_attachments WHERE inbound_message_id = ?', [old.id])
      await sqlRun('DELETE FROM inbound_messages WHERE id = ?', [old.id])
      freed += Number(old.bytesize ?? 0)
      if (currentStored - freed + msgBytes <= MAX_INBOX_STORAGE_BYTES) break
    }
  }

  // Upsert conversation thread
  const threadKey = computeThreadKey({
    messageId: input.messageId,
    inReplyTo: input.inReplyTo ?? lowerHeaders['in-reply-to'],
    references: input.references ?? lowerHeaders.references,
    subject,
    fromAddress: input.from,
  })
  const now = new Date().toISOString()
  let threadRow = (await sqlRun('SELECT id, uuid, participants, message_count FROM inbound_threads WHERE inbox_id = ? AND thread_key = ? LIMIT 1', [inboxId, threadKey]))[0]
  let threadId: number
  let threadUuid: string
  if (threadRow) {
    threadId = Number(threadRow.id)
    threadUuid = String(threadRow.uuid)
    const parts = new Set<string>(parseJsonField<string[]>(threadRow.participants, []))
    parts.add(input.from.toLowerCase())
    parts.add(input.to.toLowerCase())
    await sqlRun(
      `UPDATE inbound_threads SET participants = ${JSON_PARAM}, message_count = message_count + 1, last_message_at = ?, updated_at = ? WHERE id = ?`,
      [JSON.stringify([...parts]), now, now, threadId],
    )
  }
  else {
    threadUuid = randomUUID()
    await sqlRun(
      `INSERT INTO inbound_threads (uuid, team_id, inbox_id, thread_key, subject, participants, message_count, last_message_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?)`,
      [threadUuid, teamId, inboxId, threadKey, subject.slice(0, 998), JSON.stringify([input.from.toLowerCase(), input.to.toLowerCase()]), 1, now, now, now],
    )
    threadRow = (await sqlRun('SELECT id FROM inbound_threads WHERE uuid = ? LIMIT 1', [threadUuid]))[0]
    threadId = Number(threadRow?.id ?? 0)
  }

  const holdForSpam = spamStatus === 'suspect' && String(inboxRow.spam_policy) === 'hold_suspect'
  const heldFor = isLoop ? 'loop' : holdForSpam ? 'spam' : null
  const drainStatus = heldFor ? 'held' : (inboxRow.webhook_url ? 'pending' : 'stored')
  const retentionHours = Number(inboxRow.retention_hours ?? 168)
  const expiresAt = new Date(Date.now() + retentionHours * 3_600_000).toISOString()
  const msgUuid = randomUUID()

  await sqlRun(
    `INSERT INTO inbound_messages (uuid, team_id, inbox_id, inbound_thread_id, message_id, in_reply_to, thread_key, from_address, from_name, to_address, plus_tag, subject, text_body, html_body, headers, envelope, authentication, spam_verdict, spam_status, virus_verdict, rejected_attachments, raw_eml, bytesize, drain_status, held_for, received_at, expires_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ${JSON_PARAM}, ${JSON_PARAM}, ?, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      msgUuid, teamId, inboxId, threadId, input.messageId ?? `<${msgUuid}@${INBOUND_HOST}>`, input.inReplyTo ?? lowerHeaders['in-reply-to'] ?? null, threadKey,
      input.from.trim().toLowerCase(), input.fromName ?? null, input.to.trim().toLowerCase(), plusTag, subject.slice(0, 998),
      textBody, htmlBody, JSON.stringify(headers), JSON.stringify(input.envelope ?? { from: input.from, to: [input.to] }),
      JSON.stringify(input.authentication ?? { spf: 'pass', dkim: 'pass', dmarc: 'pass' }),
      JSON.stringify(spamVerdict), spamStatus, JSON.stringify(virusVerdict), JSON.stringify([]),
      rawEml, msgBytes, drainStatus, heldFor, now, expiresAt, now, now,
    ],
  )

  const inserted = (await sqlRun('SELECT id FROM inbound_messages WHERE uuid = ? LIMIT 1', [msgUuid]))[0]
  const dbMsgId = Number(inserted?.id ?? 0)

  let dmarcParsed = false
  const storedAttachments: Array<{ position: number, filename: string, contentType: string, bytesize: number, contentBase64: string }> = []
  let attachBytesTotal = 0
  for (let i = 0; i < (input.attachments ?? []).length; i++) {
    const att = input.attachments![i]!
    const buf = Buffer.from(att.contentBase64, 'base64')
    attachBytesTotal += buf.byteLength
    await sqlRun(
      `INSERT INTO inbound_attachments (uuid, inbound_message_id, position, filename, content_type, bytesize, content_id, disposition, content_base64, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), dbMsgId, i + 1, att.filename.slice(0, 255), att.contentType.slice(0, 160), buf.byteLength, att.contentId ?? null, att.disposition ?? 'attachment', att.contentBase64, now, now],
    )
    storedAttachments.push({ position: i + 1, filename: att.filename, contentType: att.contentType, bytesize: buf.byteLength, contentBase64: att.contentBase64 })

    // Auto-detect DMARC RUA aggregate XML/gzip reports
    if (/(?:dmarc|\.xml|\.xml\.gz)$/i.test(att.filename) || /xml|gzip/.test(att.contentType)) {
      try {
        const parsed = parseDmarcRuaReport(new Uint8Array(buf))
        if (parsed.domain && parsed.reportId) {
          const dom = (await sqlRun('SELECT id FROM sender_domains WHERE team_id = ? AND domain = ? LIMIT 1', [teamId, parsed.domain.toLowerCase()]))[0]
          await sqlRun(
            `INSERT INTO dmarc_reports (uuid, team_id, sender_domain_id, org_name, report_id, date_begin, date_end, total_count, pass_dkim_count, pass_spf_count, aligned_count, records, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?)`,
            [randomUUID(), teamId, dom?.id ?? null, parsed.orgName, parsed.reportId, parsed.dateBegin, parsed.dateEnd, parsed.totals.messages, parsed.totals.passDkim, parsed.totals.passSpf, parsed.totals.aligned, JSON.stringify(parsed.records), now, now],
          )
          dmarcParsed = true
        }
      }
      catch { /* not a DMARC report */ }
    }
  }

  await sqlRun('UPDATE inboxes SET stored_bytes = stored_bytes + ?, updated_at = ? WHERE id = ?', [msgBytes + attachBytesTotal, now, inboxId])

  // Real-time SSE notification to connected agent streams
  publishInboxEvent(inboxUuid, 'message.received', {
    id: msgUuid,
    inbox_id: inboxUuid,
    thread_id: threadUuid,
    from: input.from.toLowerCase(),
    to: input.to.toLowerCase(),
    plus_tag: plusTag,
    subject,
    spam_status: spamStatus,
    held_for: heldFor,
    received_at: now,
  })

  // Webhook delivery (if configured and not held)
  if (inboxRow.webhook_url && !heldFor) {
    const rawSecret = unseal(String(inboxRow.webhook_secret_sealed ?? ''), appKey()) ?? ''
    const totalAtt = storedAttachments.reduce((s, a) => s + a.bytesize, 0)
    const inlineAllowed = totalAtt <= MAX_WEBHOOK_INLINE_ATTACHMENT_BYTES
    const payloadObj = {
      id: msgUuid,
      inbox_id: inboxUuid,
      thread_id: threadUuid,
      from: input.from.toLowerCase(),
      to: input.to.toLowerCase(),
      plus_tag: plusTag,
      subject,
      text: textBody,
      html: htmlBody,
      headers,
      spam_verdict: spamVerdict,
      virus_verdict: virusVerdict,
      attachments: storedAttachments.map(a => ({
        index: a.position,
        filename: a.filename,
        content_type: a.contentType,
        size: a.bytesize,
        ...(inlineAllowed ? { content: a.contentBase64 } : { stripped: true, download_path: `/api/v1/inboxes/${inboxUuid}/inbound_messages/${msgUuid}/attachments/${a.position}` }),
      })),
      received_at: now,
    }
    const rawBody = JSON.stringify(payloadObj)
    const sig = createHmac('sha256', rawSecret).update(rawBody).digest('hex')
    // Best-effort non-blocking dispatch (marks delivered on 2xx and drains raw/attachments)
    fetch(String(inboxRow.webhook_url), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-commshq-signature': `sha256=${sig}`,
        'x-commshq-inbox-id': inboxUuid,
      },
      body: rawBody,
      signal: AbortSignal.timeout(5_000),
    }).then(async (res) => {
      if (res.ok) {
        await sqlRun('UPDATE inbound_messages SET drain_status = ?, raw_eml = NULL, updated_at = ? WHERE id = ?', ['delivered', new Date().toISOString(), dbMsgId])
        await sqlRun('UPDATE inbound_attachments SET content_base64 = NULL WHERE inbound_message_id = ?', [dbMsgId])
      }
      else {
        await sqlRun('UPDATE inbound_messages SET drain_status = ?, updated_at = ? WHERE id = ?', ['retrying', new Date().toISOString(), dbMsgId])
      }
    }).catch(async () => {
      try {
        await sqlRun('UPDATE inbound_messages SET drain_status = ?, updated_at = ? WHERE id = ?', ['retrying', new Date().toISOString(), dbMsgId])
      }
      catch { /* ignore */ }
    })
  }

  // Automatic forwarding with loop-protection header when forward_to is configured and not held
  if (inboxRow.forward_to && !heldFor) {
    const fwdFrom = fallbackAddress()
    void transport({
      from: { name: 'CommsHQ Forward', address: fwdFrom },
      to: [String(inboxRow.forward_to)],
      cc: [],
      bcc: [],
      replyTo: [input.from.trim().toLowerCase()],
      subject: `[Fwd] ${subject}`,
      text: textBody,
      html: htmlBody || undefined,
      headers: {
        'X-CommsHQ-Forward-Loop': inboxUuid,
        'X-Original-From': input.from.trim().toLowerCase(),
        'X-Original-To': input.to.trim().toLowerCase(),
      },
    }).catch(() => { /* best-effort forward */ })
  }

  return { accepted: true, messageId: msgUuid, inboxUuid, threadUuid, dmarcParsed }
}

// ============================================================================
// Inbound Messages, Threads, One-Call Reply & Live SSE Stream
// ============================================================================

export async function listInboundMessages(principal: InfraPrincipal, inboxId: string, url: URL): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })

  const spamFilter = url.searchParams.get('spam') || 'exclude'
  const threadFilter = url.searchParams.get('thread_id')
  const q = url.searchParams.get('q')?.trim().toLowerCase()
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 25)))

  const conds = ['m.inbox_id = ?']
  const params: unknown[] = [inbox.id]
  if (spamFilter === 'only') { conds.push('m.spam_status = ?'); params.push('suspect') }
  else if (spamFilter !== 'include') { conds.push('m.spam_status != ?'); params.push('suspect') }

  if (threadFilter) {
    conds.push('t.uuid = ?')
    params.push(threadFilter)
  }
  if (q) {
    conds.push('(LOWER(m.subject) LIKE ? OR LOWER(m.from_address) LIKE ? OR LOWER(m.text_body) LIKE ?)')
    params.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }

  params.push(limit)
  const rows = await sqlRun(
    `SELECT m.*, t.uuid AS thread_uuid
       FROM inbound_messages m
       LEFT JOIN inbound_threads t ON t.id = m.inbound_thread_id
      WHERE ${conds.join(' AND ')}
      ORDER BY m.received_at DESC LIMIT ?`,
    params,
  )

  return apiJson({
    inbound_messages: rows.map(r => ({
      id: String(r.uuid),
      inbox_id: String(inbox.uuid),
      thread_id: r.thread_uuid ? String(r.thread_uuid) : null,
      from: String(r.from_address),
      from_name: r.from_name ? String(r.from_name) : null,
      to: String(r.to_address),
      plus_tag: r.plus_tag ? String(r.plus_tag) : null,
      subject: principal.isAdmin ? String(r.subject) : maskSupportPii(String(r.subject)),
      spam_status: String(r.spam_status),
      held_for: r.held_for ? String(r.held_for) : null,
      drain_status: String(r.drain_status),
      label: r.label ? String(r.label) : null,
      received_at: String(r.received_at),
      expires_at: String(r.expires_at),
    })),
  })
}

export async function showInboundMessage(principal: InfraPrincipal, inboxId: string, msgId: string): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const msg = (await sqlRun(
    `SELECT m.*, t.uuid AS thread_uuid
       FROM inbound_messages m
       LEFT JOIN inbound_threads t ON t.id = m.inbound_thread_id
      WHERE m.inbox_id = ? AND (m.uuid = ? OR CAST(m.id AS TEXT) = ?) LIMIT 1`,
    [inbox.id, msgId, msgId],
  ))[0]
  if (!msg) return apiError(404, { error: 'Not found' })

  const atts = await sqlRun('SELECT position, filename, content_type, bytesize, disposition, content_base64 FROM inbound_attachments WHERE inbound_message_id = ? ORDER BY position ASC', [msg.id])
  const rawText = String(msg.text_body ?? '') || (msg.html_body ? htmlToPlainText(String(msg.html_body)) : '')

  return apiJson({
    inbound_message: {
      id: String(msg.uuid),
      inbox_id: String(inbox.uuid),
      thread_id: msg.thread_uuid ? String(msg.thread_uuid) : null,
      message_id: msg.message_id ? String(msg.message_id) : null,
      in_reply_to: msg.in_reply_to ? String(msg.in_reply_to) : null,
      from: String(msg.from_address),
      from_name: msg.from_name ? String(msg.from_name) : null,
      to: String(msg.to_address),
      plus_tag: msg.plus_tag ? String(msg.plus_tag) : null,
      subject: principal.isAdmin ? String(msg.subject) : maskSupportPii(String(msg.subject)),
      text: principal.isAdmin ? rawText : maskSupportPii(rawText),
      html: principal.isAdmin ? (msg.html_body ? String(msg.html_body) : null) : null,
      headers: parseJsonField(msg.headers, {}),
      envelope: parseJsonField(msg.envelope, {}),
      authentication: parseJsonField(msg.authentication, {}),
      spam_verdict: parseJsonField(msg.spam_verdict, {}),
      spam_status: String(msg.spam_status),
      virus_verdict: parseJsonField(msg.virus_verdict, {}),
      drain_status: String(msg.drain_status),
      held_for: msg.held_for ? String(msg.held_for) : null,
      label: msg.label ? String(msg.label) : null,
      attachments: atts.map(a => ({
        index: Number(a.position),
        filename: String(a.filename),
        content_type: String(a.content_type),
        size: Number(a.bytesize ?? 0),
        disposition: String(a.disposition ?? 'attachment'),
        available: Boolean(a.content_base64),
      })),
      received_at: String(msg.received_at),
      expires_at: String(msg.expires_at),
    },
  })
}

export async function labelInboundMessage(principal: InfraPrincipal, inboxId: string, msgId: string, body: Record<string, unknown>): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const label = String(body.label ?? '')
  if (label !== 'spam' && label !== 'not_spam') return validationErrors(['label must be spam or not_spam'])

  const msg = (await sqlRun('SELECT * FROM inbound_messages WHERE inbox_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [inbox.id, msgId, msgId]))[0]
  if (!msg) return apiError(404, { error: 'Not found' })

  const now = new Date().toISOString()
  // Labeling `not_spam` releases a spam hold, never a loop hold.
  let nextHeld = msg.held_for
  let nextDrain = String(msg.drain_status)
  let nextSpam = String(msg.spam_status)
  if (label === 'not_spam') {
    nextSpam = 'clean'
    if (msg.held_for === 'spam') {
      nextHeld = null
      nextDrain = inbox.webhook_url ? 'pending' : 'stored'
    }
  }
  else if (label === 'spam') {
    nextSpam = 'suspect'
  }

  await sqlRun(
    'UPDATE inbound_messages SET label = ?, spam_status = ?, held_for = ?, drain_status = ?, updated_at = ? WHERE id = ?',
    [label, nextSpam, nextHeld, nextDrain, now, msg.id],
  )
  return apiJson({ id: String(msg.uuid), label, spam_status: nextSpam, held_for: nextHeld, drain_status: nextDrain })
}

export async function rawInboundMessage(principal: InfraPrincipal, inboxId: string, msgId: string): Promise<Response> {
  if (!principal.isAdmin) return apiError(404, { error: 'Not found' })
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const msg = (await sqlRun('SELECT raw_eml, drain_status FROM inbound_messages WHERE inbox_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [inbox.id, msgId, msgId]))[0]
  if (!msg) return apiError(404, { error: 'Not found' })
  if (!msg.raw_eml) return apiError(410, { error: 'gone', message: 'Raw message payload has been drained or expired.' })
  return new Response(String(msg.raw_eml), {
    status: 200,
    headers: { 'content-type': 'message/rfc822', 'cache-control': 'no-store' },
  })
}

export async function downloadInboundAttachment(principal: InfraPrincipal, inboxId: string, msgId: string, indexParam: string): Promise<Response> {
  if (!principal.isAdmin) return apiError(404, { error: 'Not found' })
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const msg = (await sqlRun('SELECT id FROM inbound_messages WHERE inbox_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [inbox.id, msgId, msgId]))[0]
  if (!msg) return apiError(404, { error: 'Not found' })
  const pos = Number(indexParam)
  const att = (await sqlRun('SELECT filename, content_type, content_base64 FROM inbound_attachments WHERE inbound_message_id = ? AND position = ? LIMIT 1', [msg.id, pos]))[0]
  if (!att) return apiError(404, { error: 'Not found' })
  if (!att.content_base64) return apiError(410, { error: 'gone', message: 'Attachment content has been drained after webhook delivery.' })
  const buf = Buffer.from(String(att.content_base64), 'base64')
  return new Response(buf, {
    status: 200,
    headers: {
      'content-type': String(att.content_type || 'application/octet-stream'),
      'content-disposition': `attachment; filename="${String(att.filename).replace(/"/g, '')}"`,
      'cache-control': 'no-store',
    },
  })
}

export async function listInboxThreads(principal: InfraPrincipal, inboxId: string): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const rows = await sqlRun(
    'SELECT * FROM inbound_threads WHERE inbox_id = ? ORDER BY last_message_at DESC LIMIT 100',
    [inbox.id],
  )
  return apiJson({
    threads: rows.map(r => ({
      id: String(r.uuid),
      inbox_id: String(inbox.uuid),
      thread_key: String(r.thread_key),
      subject: principal.isAdmin ? String(r.subject) : maskSupportPii(String(r.subject)),
      participants: parseJsonField<string[]>(r.participants, []),
      message_count: Number(r.message_count ?? 0),
      last_message_at: String(r.last_message_at),
    })),
  })
}

export async function showInboxThread(principal: InfraPrincipal, inboxId: string, threadId: string): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const thread = (await sqlRun('SELECT * FROM inbound_threads WHERE inbox_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [inbox.id, threadId, threadId]))[0]
  if (!thread) return apiError(404, { error: 'Not found' })
  const messages = await sqlRun('SELECT * FROM inbound_messages WHERE inbound_thread_id = ? ORDER BY received_at ASC', [thread.id])
  return apiJson({
    thread: {
      id: String(thread.uuid),
      inbox_id: String(inbox.uuid),
      subject: principal.isAdmin ? String(thread.subject) : maskSupportPii(String(thread.subject)),
      participants: parseJsonField<string[]>(thread.participants, []),
      message_count: Number(thread.message_count ?? messages.length),
      last_message_at: String(thread.last_message_at),
      messages: messages.map(m => ({
        id: String(m.uuid),
        from: String(m.from_address),
        to: String(m.to_address),
        subject: principal.isAdmin ? String(m.subject) : maskSupportPii(String(m.subject)),
        text: principal.isAdmin ? String(m.text_body ?? '') : maskSupportPii(String(m.text_body ?? '')),
        received_at: String(m.received_at),
      })),
    },
  })
}

/**
 * One-Call Threaded Reply (CommsHQ differentiator):
 * Automatically sets `In-Reply-To`, `References`, `Subject: Re: ...`, and sends
 * from the inbox address (or an explicitly supplied verified `from`).
 */
export async function replyToInboundMessage(principal: InfraPrincipal, inboxId: string, msgId: string, body: Record<string, unknown>): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const msg = (await sqlRun('SELECT * FROM inbound_messages WHERE inbox_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [inbox.id, msgId, msgId]))[0]
  if (!msg) return apiError(404, { error: 'Not found' })

  const originalSubject = String(msg.subject ?? '')
  const replySubject = body.subject ? String(body.subject) : (/^re:/i.test(originalSubject) ? originalSubject : `Re: ${originalSubject}`)
  const origMsgId = msg.message_id ? String(msg.message_id) : `<${String(msg.uuid)}@${INBOUND_HOST}>`
  const inboxAddr = String(inbox.address).replace(/^\*@/, 'reply@')
  const fromAddr = body.from
    ? String(body.from)
    : (String(inbox.host) === INBOUND_HOST ? undefined : inboxAddr)
  const headers: Record<string, string> = {
    ...(body.headers && typeof body.headers === 'object' ? (body.headers as Record<string, string>) : {}),
    'In-Reply-To': origMsgId,
    'References': origMsgId,
  }

  return composeAndQueueEmail(principal, {
    ...(fromAddr ? { from: fromAddr } : {}),
    reply_to: body.reply_to ?? inboxAddr,
    to: [String(msg.from_address)],
    subject: replySubject,
    html: body.html,
    text: body.text,
    cluster_id: body.cluster_id,
    tenant_id: body.tenant_id,
    sandbox: body.sandbox,
    headers,
    unique_args: {
      inbox_id: String(inbox.uuid),
      reply_to_message_id: String(msg.uuid),
    },
  }, { allowSandbox: true })
}

/**
 * Live SSE stream for an inbox so AI agents can watch incoming mail in real time
 * without polling or exposing a public webhook URL.
 */
export async function streamInboxEvents(principal: InfraPrincipal, inboxId: string, signal?: AbortSignal): Promise<Response> {
  const inbox = await findInboxRow(principal.teamId, inboxId)
  if (!inbox || inbox.disabled_at) return apiError(404, { error: 'Not found' })
  const inboxUuid = String(inbox.uuid)
  const encoder = new TextEncoder()

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (ev: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`))
        }
        catch { /* closed */ }
      }
      send('connected', { inbox_id: inboxUuid, address: String(inbox.address), ts: new Date().toISOString() })
      const listener: SseListener = ({ event, data }) => send(event, data)
      if (!inboxSubscribers.has(inboxUuid)) inboxSubscribers.set(inboxUuid, new Set())
      inboxSubscribers.get(inboxUuid)!.add(listener)

      const heartbeat = setInterval(() => send('ping', { ts: Date.now() }), 20_000)
      const cleanup = () => {
        clearInterval(heartbeat)
        inboxSubscribers.get(inboxUuid)?.delete(listener)
        try { controller.close() } catch { /* already closed */ }
      }
      if (signal) {
        if (signal.aborted) cleanup()
        else signal.addEventListener('abort', cleanup, { once: true })
      }
    },
  })

  return new Response(stream, {
    status: 200,
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'connection': 'keep-alive',
    },
  })
}
