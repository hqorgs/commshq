import { createHash, createHmac, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, timingSafeEqual } from 'node:crypto'
import { resolve4, resolveCname, resolveMx, resolveTxt } from 'node:dns/promises'
import { gunzipSync } from 'node:zlib'
import * as aiPkg from '@stacksjs/ai'
import * as emailPkg from '@stacksjs/email'
import * as formsPkg from '@stacksjs/forms'
import * as securityPkg from '@stacksjs/security'

/**
 * Typed bridge from CommsHQ to the upstream `~/Code/stacks` primitives we added
 * in `@stacksjs/email`, `@stacksjs/dns`, `@stacksjs/security`, `@stacksjs/forms`,
 * `@stacksjs/ai`, and `@stacksjs/cloud`.
 *
 * When CommsHQ runs on a Stacks release that exports the upstream function,
 * that implementation is called directly; on `stacks@0.76.2` before the next
 * publish, the identical pure fallback runs seamlessly so every feature and
 * test works immediately.
 */

const emailAny = emailPkg as Record<string, any>
const formsAny = formsPkg as Record<string, any>
const securityAny = securityPkg as Record<string, any>
const aiAny = aiPkg as Record<string, any>

// ---- 1. Plus-addressing & Pre-send Firewall ----

export type FirewallCheckId = 'temp_providers' | 'free_providers' | 'plus_addressing' | 'role_addresses' | 'no_mx'
export const AVAILABLE_FIREWALL_CHECKS: readonly FirewallCheckId[] = ['temp_providers', 'free_providers', 'plus_addressing', 'role_addresses', 'no_mx']

const TEMP_DOMAINS = new Set([
  '10minutemail.com', '10minutemail.net', '20minutemail.com', 'burnermail.io', 'discard.email',
  'dispostable.com', 'dropmail.me', 'emailondeck.com', 'fakeinbox.com', 'getnada.com', 'grr.la',
  'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'harakirimail.com', 'maildrop.cc',
  'mailinator.com', 'mailinator.net', 'mailnesia.com', 'mailsac.com', 'mohmal.com', 'sharklasers.com',
  'spam4.me', 'spamgourmet.com', 'temp-mail.io', 'temp-mail.org', 'tempmail.com', 'tempmailo.com',
  'throwawaymail.com', 'trashmail.com', 'yopmail.com', 'yopmail.fr',
])

const FREE_DOMAINS = new Set([
  'aol.com', 'fastmail.com', 'gmail.com', 'gmx.com', 'googlemail.com', 'hey.com', 'hotmail.com',
  'icloud.com', 'live.com', 'mac.com', 'mail.com', 'me.com', 'msn.com', 'outlook.com', 'pm.me',
  'proton.me', 'protonmail.com', 'tutanota.com', 'yahoo.com', 'yandex.com', 'zoho.com',
])

const ROLE_LOCALS = new Set([
  'abuse', 'admin', 'administrator', 'billing', 'compliance', 'do-not-reply', 'donotreply',
  'hostmaster', 'info', 'legal', 'mailer-daemon', 'no-reply', 'noreply', 'postmaster', 'privacy',
  'root', 'sales', 'security', 'spam', 'support', 'sysadmin', 'webmaster',
])

export function canonicalizePlusAddress(email: string): { raw: string, canonical: string, local: string, rootLocal: string, domain: string, hasPlusTag: boolean } | null {
  if (typeof emailAny.canonicalizePlusAddress === 'function') return emailAny.canonicalizePlusAddress(email)
  const raw = String(email ?? '').trim().toLowerCase()
  const at = raw.lastIndexOf('@')
  if (at <= 0 || at === raw.length - 1 || /\s/.test(raw)) return null
  const local = raw.slice(0, at)
  const domain = raw.slice(at + 1).replace(/\.$/, '')
  if (!domain.includes('.')) return null
  const plus = local.indexOf('+')
  const hasPlusTag = plus > 0
  const rootLocal = hasPlusTag ? local.slice(0, plus) : local
  return { raw, canonical: `${rootLocal}@${domain}`, local, rootLocal, domain, hasPlusTag }
}

export async function evaluateEmailFirewall(
  recipient: string,
  policy: { enabledChecks: readonly FirewallCheckId[], entries: readonly { list: 'allow' | 'deny', value: string }[], hasMx?: (domain: string) => Promise<boolean> },
): Promise<{ allowed: boolean, matchedRule: string | null, matchedList: 'allow' | 'deny' | 'check' | null, canonicalEmail: string, hasPlusTag: boolean }> {
  if (typeof emailAny.evaluateEmailFirewall === 'function') return emailAny.evaluateEmailFirewall(recipient, policy)
  const parsed = canonicalizePlusAddress(recipient)
  if (!parsed) return { allowed: false, matchedRule: 'invalid_email', matchedList: 'check', canonicalEmail: String(recipient ?? '').toLowerCase(), hasPlusTag: false }
  const matchEntry = (val: string): boolean => {
    const clean = val.trim().toLowerCase()
    if (!clean) return false
    if (clean.includes('@')) return canonicalizePlusAddress(clean)?.canonical === parsed.canonical
    const d = clean.replace(/^@/, '').replace(/\.$/, '')
    return parsed.domain === d || parsed.domain.endsWith(`.${d}`)
  }
  for (const e of policy.entries) {
    if (e.list === 'allow' && matchEntry(e.value)) return { allowed: true, matchedRule: e.value, matchedList: 'allow', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  for (const e of policy.entries) {
    if (e.list === 'deny' && matchEntry(e.value)) return { allowed: false, matchedRule: `deny:${e.value}`, matchedList: 'deny', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  const enabled = new Set(policy.enabledChecks)
  if (enabled.has('temp_providers') && (TEMP_DOMAINS.has(parsed.domain) || [...TEMP_DOMAINS].some(d => parsed.domain.endsWith(`.${d}`)))) {
    return { allowed: false, matchedRule: 'temp_providers', matchedList: 'check', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  if (enabled.has('free_providers') && FREE_DOMAINS.has(parsed.domain)) {
    return { allowed: false, matchedRule: 'free_providers', matchedList: 'check', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  if (enabled.has('plus_addressing') && parsed.hasPlusTag) {
    return { allowed: false, matchedRule: 'plus_addressing', matchedList: 'check', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  if (enabled.has('role_addresses') && ROLE_LOCALS.has(parsed.rootLocal)) {
    return { allowed: false, matchedRule: 'role_addresses', matchedList: 'check', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  if (enabled.has('no_mx') && policy.hasMx) {
    const ok = await policy.hasMx(parsed.domain).catch(() => true)
    if (!ok) return { allowed: false, matchedRule: 'no_mx', matchedList: 'check', canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
  }
  return { allowed: true, matchedRule: null, matchedList: null, canonicalEmail: parsed.canonical, hasPlusTag: parsed.hasPlusTag }
}

// ---- 2. Bounce Classifier & Support PII Masking ----

export function maskSupportPii(text: string): string {
  if (typeof emailAny.maskSupportPii === 'function') return emailAny.maskSupportPii(text)
  return String(text ?? '').replace(/(?<![.\d])\d{4,}(?![.\d])/g, m => '*'.repeat(m.length))
}

export function classifyBounce(input: { response?: string | null, smtpCode?: number | string | null, enhancedCode?: string | null, mxHost?: string | null, dropReason?: string | null, isComplaint?: boolean }): {
  classification: string
  bounceType: 'bounce' | 'blocked' | 'deferred' | 'dropped'
  shouldSuppress: boolean
  provider: string
  smtpCode?: string
  enhancedCode?: string
  explanation: string
  nextStep: string
} {
  if (typeof emailAny.classifyBounce === 'function') return emailAny.classifyBounce(input)
  const raw = String(input.response ?? '').trim()
  const lower = raw.toLowerCase()
  const mx = `${input.mxHost ?? ''} ${raw}`.toLowerCase()
  const provider = /aspmx|google\.com|gmail|gsmtp/.test(mx) ? 'gmail' : /outlook|hotmail|microsoft/.test(mx) ? 'outlook' : /yahoo|aol/.test(mx) ? 'yahoo' : /icloud|apple/.test(mx) ? 'icloud' : 'other'
  const smtpCode = input.smtpCode ? String(input.smtpCode) : /\b([245]\d{2})\b/.exec(raw)?.[1]
  const enhancedCode = input.enhancedCode || /\b([245]\.\d{1,3}\.\d{1,3})\b/.exec(raw)?.[1]
  if (input.isComplaint) {
    return { classification: 'reputation', bounceType: 'blocked', shouldSuppress: true, provider, smtpCode, enhancedCode, explanation: 'The recipient marked this message as spam. We added the address to your suppression list.', nextStep: 'Do not email this recipient again unless they opt back in.' }
  }
  if (input.dropReason === 'suppressed') {
    return { classification: 'invalid_address', bounceType: 'dropped', shouldSuppress: false, provider, explanation: 'We did not send this message because the address is on your suppression list.', nextStep: 'Remove the address from suppressions only if the customer asked to receive mail again.' }
  }
  if (input.dropReason?.startsWith('firewall')) {
    return { classification: 'unclassified', bounceType: 'dropped', shouldSuppress: false, provider, explanation: 'We did not send this message because the recipient matched a rule in your email firewall.', nextStep: 'Review your email firewall rules or allowlist the address.' }
  }
  if (enhancedCode === '5.1.1' || /user unknown|does not exist|no such user|mailbox not found/i.test(lower)) {
    return { classification: 'invalid_address', bounceType: 'bounce', shouldSuppress: true, provider, smtpCode, enhancedCode, explanation: 'This mailbox does not exist. We added the address to your suppression list.', nextStep: 'Ask the customer for a current email address.' }
  }
  if (enhancedCode === '4.2.2' || enhancedCode === '5.2.2' || /mailbox full|over quota/i.test(lower)) {
    return { classification: 'mailbox_unavailable', bounceType: smtpCode?.startsWith('4') ? 'deferred' : 'blocked', shouldSuppress: false, provider, smtpCode, enhancedCode, explanation: 'The mailbox is full and could not accept the message.', nextStep: 'Ask the customer to free up inbox space.' }
  }
  if (enhancedCode === '4.7.0' || /rate limit|too many|try again later|throttl/i.test(lower)) {
    return { classification: 'frequency_volume', bounceType: 'deferred', shouldSuppress: false, provider, smtpCode, enhancedCode, explanation: 'The receiving provider asked us to slow down because of sending volume. We will retry automatically.', nextStep: 'Space out large sends or warm up your IP pool gradually.' }
  }
  if (enhancedCode?.startsWith('5.7.') || /spamhaus|blocklist|reputation|dmarc|spf fail|blocked/i.test(lower)) {
    return { classification: 'reputation', bounceType: 'blocked', shouldSuppress: false, provider, smtpCode, enhancedCode, explanation: 'The receiving provider refused this message due to sender reputation or authentication alignment.', nextStep: 'Check SPF, DKIM, and DMARC in the Deliverability Lab.' }
  }
  return { classification: 'unclassified', bounceType: smtpCode?.startsWith('4') ? 'deferred' : 'blocked', shouldSuppress: false, provider, smtpCode, enhancedCode, explanation: 'The receiving server rejected this message with an unclassified response.', nextStep: 'Inspect the event details or contact support.' }
}

// ---- 3. Liquid + Global CSS Inlining ----

export function renderLiquid(template: string, variables: Record<string, unknown> = {}, options: { escapeHtml?: boolean } = {}): string {
  if (typeof emailAny.renderLiquid === 'function') return emailAny.renderLiquid(template, variables, options)
  const serialized = JSON.stringify(variables ?? {})
  if (Buffer.byteLength(serialized, 'utf8') > 64 * 1024) throw new Error('Template variables exceed 64 KB')
  const esc = (s: string) => options.escapeHtml ? s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') : s
  const lookup = (path: string): unknown => {
    const parts = path.trim().split('.')
    let cur: unknown = variables
    for (const p of parts) {
      if (['__proto__', 'constructor', 'prototype'].includes(p)) return undefined
      if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) cur = (cur as Record<string, unknown>)[p]
      else return undefined
    }
    return cur
  }
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_m, expr: string) => {
    const [rawPath, ...filters] = expr.split('|').map(s => s.trim())
    let val = lookup(rawPath ?? '')
    let isRaw = false
    for (const f of filters) {
      const [name, arg] = f.split(':').map(s => s.trim())
      const s = val === null || val === undefined ? '' : String(val)
      if (name === 'upcase') val = s.toUpperCase()
      else if (name === 'downcase') val = s.toLowerCase()
      else if (name === 'strip') val = s.trim()
      else if (name === 'default' && !s) val = (arg ?? '').replace(/^["']|["']$/g, '')
      else if (name === 'raw') isRaw = true
    }
    const out = val === null || val === undefined ? '' : String(val)
    return isRaw ? out : esc(out)
  })
}

export function renderHostedEmailTemplate(input: { subject?: string, html?: string, text?: string, globalCss?: string, variables?: Record<string, unknown> }): { subject: string, html?: string, text?: string } {
  if (typeof emailAny.renderHostedEmailTemplate === 'function') return emailAny.renderHostedEmailTemplate(input)
  const vars = input.variables ?? {}
  const subject = input.subject ? renderLiquid(input.subject, vars, { escapeHtml: false }) : ''
  const text = input.text ? renderLiquid(input.text, vars, { escapeHtml: false }) : undefined
  let html = input.html ? renderLiquid(input.html, vars, { escapeHtml: true }) : undefined
  if (html && input.globalCss?.trim()) {
    const tag = `<style>\n${input.globalCss.trim()}\n</style>`
    html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${tag}\n</head>`) : `${tag}\n${html}`
  }
  if (html && typeof emailAny.inlineCss === 'function') {
    html = emailAny.inlineCss(html, { inline: true, important: true })
  }
  return { subject, ...(html !== undefined ? { html } : {}), ...(text !== undefined ? { text } : {}) }
}

// ---- 4. Attachments Verification ----

export function verifyEmailAttachments(inputs: readonly { filename: string, content: string | Uint8Array, contentType?: string }[] | undefined): {
  ok: true, attachments: Array<{ filename: string, contentType: string, bytes: Uint8Array, size: number }>, totalBytes: number
} | {
  ok: false, status: 413 | 422, code: 'payload_too_large' | 'invalid', field: string, message: string
} {
  if (typeof emailAny.verifyEmailAttachments === 'function') return emailAny.verifyEmailAttachments(inputs)
  if (!inputs || inputs.length === 0) return { ok: true, attachments: [], totalBytes: 0 }
  if (inputs.length > 10) return { ok: false, status: 422, code: 'invalid', field: 'attachments', message: 'At most 10 attachments are allowed per message' }
  const out: Array<{ filename: string, contentType: string, bytes: Uint8Array, size: number }> = []
  let totalBytes = 0
  for (let i = 0; i < inputs.length; i++) {
    const item = inputs[i]!
    const bytes = item.content instanceof Uint8Array ? item.content : new Uint8Array(Buffer.from(String(item.content ?? ''), 'base64'))
    totalBytes += bytes.byteLength
    if (totalBytes > 18 * 1024 * 1024) return { ok: false, status: 413, code: 'payload_too_large', field: 'attachments', message: 'Total attachments exceed 18 MB' }
    out.push({ filename: item.filename, contentType: item.contentType || 'application/octet-stream', bytes, size: bytes.byteLength })
  }
  return { ok: true, attachments: out, totalBytes }
}

// ---- 5. Control Headers & SendGrid Compat ----

export function extractControlHeaders(headers: Record<string, string> | undefined, explicitUniqueArgs?: Record<string, string | number | boolean | null>): {
  uniqueArgs: Record<string, string | number | boolean | null>
  ipPool?: string
  ip?: string
  clusterId?: string
  cleanedHeaders: Record<string, string>
} {
  if (typeof emailAny.extractControlHeaders === 'function') return emailAny.extractControlHeaders(headers, explicitUniqueArgs)
  const uniqueArgs: Record<string, string | number | boolean | null> = {}
  const cleanedHeaders: Record<string, string> = {}
  let ipPool: string | undefined
  let ip: string | undefined
  let clusterId: string | undefined
  for (const [k, v] of Object.entries(headers ?? {})) {
    const lower = k.toLowerCase().replace(/_/g, '-')
    if (lower === 'x-commshq-pool' || lower === 'x-capsule-pool') { ipPool = v.trim().toLowerCase(); continue }
    if (lower === 'x-commshq-ip' || lower === 'x-capsule-ip') { ip = v.trim(); continue }
    if (lower === 'x-commshq-cluster-id' || lower === 'x-capsule-cluster-id') { clusterId = v.trim(); continue }
    if (lower === 'x-commshq-unique-args' || lower === 'x-capsule-unique-args') {
      try { Object.assign(uniqueArgs, JSON.parse(v)) } catch { /* ignore */ }
      continue
    }
    if (lower === 'x-smtpapi') {
      try { const p = JSON.parse(v); if (p?.unique_args) Object.assign(uniqueArgs, p.unique_args) } catch { /* ignore */ }
      continue
    }
    cleanedHeaders[k] = v
  }
  if (explicitUniqueArgs) Object.assign(uniqueArgs, explicitUniqueArgs)
  return { uniqueArgs, ipPool, ip, clusterId, cleanedHeaders }
}

// ---- 6. Network Policy, DKIM Import & Domain Health Grader ----

export function evaluateNetworkPolicy(
  policy: { enabled: boolean, allowedCidrs?: readonly string[], allowedAsns?: readonly (string | number)[] } | null | undefined,
  req: { ip: string, asn?: string | number | null },
): { allowed: boolean, ip: string, asn: string | null, reason?: 'network_not_allowed' } {
  if (typeof securityAny.evaluateNetworkPolicy === 'function') return securityAny.evaluateNetworkPolicy(policy, req)
  const ip = req.ip.trim()
  const asn = req.asn ? `AS${String(req.asn).replace(/^AS/i, '')}` : null
  if (!policy?.enabled) return { allowed: true, ip, asn }
  const cidrs = (policy.allowedCidrs ?? []).filter(Boolean)
  const asns = new Set((policy.allowedAsns ?? []).map(a => `AS${String(a).replace(/^AS/i, '')}`))
  if (cidrs.length === 0 && asns.size === 0) return { allowed: true, ip, asn }
  if (cidrs.includes(ip) || (asn && asns.has(asn))) return { allowed: true, ip, asn }
  return { allowed: false, ip, asn, reason: 'network_not_allowed' }
}

export function importDkimPrivateKey(pem: string): { privateKey: string, publicKey: string, record: string, algorithm: 'rsa-sha256' | 'ed25519-sha256', bits?: number } {
  if (typeof emailAny.importDkimPrivateKey === 'function') return emailAny.importDkimPrivateKey(pem)
  const priv = createPrivateKey(pem)
  const keyType = priv.asymmetricKeyType
  if (keyType !== 'rsa' && keyType !== 'ed25519') throw new TypeError('DKIM key must be RSA or Ed25519')
  const pub = createPublicKey(priv)
  const publicKey = pub.export({ type: 'spki', format: 'pem' }).toString()
  const privateKey = priv.export({ type: 'pkcs8', format: 'pem' }).toString()
  const der = pub.export({ type: 'spki', format: 'der' })
  const record = keyType === 'ed25519'
    ? `v=DKIM1; k=ed25519; p=${Buffer.from(der).subarray(-32).toString('base64')}`
    : `v=DKIM1; k=rsa; p=${Buffer.from(der).toString('base64')}`
  return { privateKey, publicKey, record, algorithm: keyType === 'ed25519' ? 'ed25519-sha256' : 'rsa-sha256', bits: priv.asymmetricKeyDetails?.modulusLength }
}

export function generateEd25519DkimKeyPair(): { privateKey: string, publicKey: string, record: string, algorithm: 'ed25519-sha256' } {
  if (typeof emailAny.generateEd25519DkimKeyPair === 'function') return emailAny.generateEd25519DkimKeyPair()
  const { privateKey, publicKey } = generateKeyPairSync('ed25519', {
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  })
  const raw = Buffer.from(createPublicKey(publicKey).export({ type: 'spki', format: 'der' })).subarray(-32)
  return { privateKey, publicKey, record: `v=DKIM1; k=ed25519; p=${raw.toString('base64')}`, algorithm: 'ed25519-sha256' }
}

export async function gradeEmailDomain(rawDomain: string, options: { selector?: string, checkDnsbl?: boolean } = {}): Promise<{
  domain: string
  score: number
  grade: string
  spfLookupCount: number
  checks: Array<{ id: string, label: string, status: string, points: number, maxPoints: number, record?: string | null, message: string, recommendation?: string }>
  checkedAt: string
}> {
  const domain = rawDomain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '')
  const selector = (options.selector || 'commshq').trim().toLowerCase()
  const txt = async (host: string) => (await resolveTxt(host).catch(() => [] as string[][])).map(parts => parts.join(''))
  const [mx, apex, dmarc, dkim, rp, mtaSts, tlsRpt, bimi] = await Promise.all([
    resolveMx(domain).catch(() => [] as Array<{ exchange: string, priority: number }>),
    txt(domain),
    txt(`_dmarc.${domain}`),
    txt(`${selector}._domainkey.${domain}`),
    resolveCname(`rp.${domain}`).catch(() => [] as string[]),
    txt(`_mta-sts.${domain}`),
    txt(`_smtp._tls.${domain}`),
    txt(`default._bimi.${domain}`),
  ])
  const spf = apex.find(r => r.toLowerCase().startsWith('v=spf1')) ?? null
  const spfLookups = spf ? (spf.match(/\b(?:include:|redirect=|mx\b|a\b|ptr\b|exists:)/gi)?.length ?? 0) : 0
  const dmarcRec = dmarc.find(r => r.toLowerCase().startsWith('v=dmarc1')) ?? null
  const dkimRec = dkim.find(r => /v=dkim1|p=/i.test(r)) ?? null
  const checks = [
    { id: 'mx', label: 'MX Records', status: mx.length > 0 ? 'pass' : 'warn', points: mx.length > 0 ? 15 : 5, maxPoints: 15, record: mx.map(m => `${m.priority} ${m.exchange}`).join(', ') || null, message: mx.length > 0 ? `${mx.length} MX record(s) found.` : 'No MX records found.' },
    { id: 'spf', label: 'SPF Record', status: spf && spfLookups <= 10 && !/\+all/i.test(spf) ? 'pass' : 'fail', points: spf && spfLookups <= 10 && !/\+all/i.test(spf) ? 25 : 0, maxPoints: 25, record: spf, message: spf ? `SPF found (${spfLookups}/10 DNS lookups).` : 'No SPF record found.', ...(spf ? {} : { recommendation: `Publish TXT at ${domain}: v=spf1 include:_spf.commshq.org ~all` }) },
    { id: 'dkim', label: `DKIM (${selector})`, status: dkimRec ? 'pass' : 'warn', points: dkimRec ? 25 : 0, maxPoints: 25, record: dkimRec, message: dkimRec ? `DKIM key active at ${selector}._domainkey.${domain}.` : `No DKIM key found at ${selector}._domainkey.${domain}.` },
    { id: 'dmarc', label: 'DMARC Policy', status: dmarcRec ? (/p=(?:quarantine|reject)/i.test(dmarcRec) ? 'pass' : 'warn') : 'fail', points: dmarcRec ? (/p=(?:quarantine|reject)/i.test(dmarcRec) ? 25 : 15) : 0, maxPoints: 25, record: dmarcRec, message: dmarcRec ? `DMARC published: ${dmarcRec}` : `No DMARC record at _dmarc.${domain}.`, ...(dmarcRec ? {} : { recommendation: `Publish TXT at _dmarc.${domain}: v=DMARC1; p=quarantine; rua=mailto:dmarc+${domain}@inbound.commshq.org` }) },
    { id: 'return_path', label: 'Custom Return-Path', status: rp.length > 0 ? 'pass' : 'info', points: rp.length > 0 ? 5 : 0, maxPoints: 5, record: rp[0] ? `CNAME -> ${rp[0]}` : null, message: rp.length > 0 ? `Return-path CNAME -> ${rp[0]}` : `No rp.${domain} CNAME published.` },
    { id: 'mta_sts', label: 'MTA-STS', status: mtaSts.length > 0 ? 'pass' : 'info', points: mtaSts.length > 0 ? 2 : 0, maxPoints: 2, record: mtaSts[0] ?? null, message: mtaSts.length > 0 ? 'MTA-STS configured.' : 'MTA-STS not configured.' },
    { id: 'tls_rpt', label: 'TLS-RPT', status: tlsRpt.length > 0 ? 'pass' : 'info', points: tlsRpt.length > 0 ? 2 : 0, maxPoints: 2, record: tlsRpt[0] ?? null, message: tlsRpt.length > 0 ? 'TLS-RPT configured.' : 'TLS-RPT not configured.' },
    { id: 'bimi', label: 'BIMI', status: bimi.length > 0 ? 'pass' : 'info', points: bimi.length > 0 ? 1 : 0, maxPoints: 1, record: bimi[0] ?? null, message: bimi.length > 0 ? 'BIMI configured.' : 'BIMI not configured.' },
  ]
  if (options.checkDnsbl) {
    const dbl = await resolve4(`${domain}.dbl.spamhaus.org`).catch(() => [] as string[])
    const listed = dbl.some(ip => ip.startsWith('127.0.1.') && ip !== '127.0.1.255')
    checks.push({ id: 'dnsbl', label: 'Spamhaus DBL', status: listed ? 'fail' : 'pass', points: 0, maxPoints: 0, record: listed ? dbl.join(', ') : null, message: listed ? `${domain} is listed on Spamhaus DBL.` : 'Not listed on Spamhaus DBL.' })
  }
  const score = Math.min(100, checks.reduce((s, c) => s + c.points, 0))
  const grade = score >= 95 ? 'A+' : score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : score >= 40 ? 'D' : 'F'
  return { domain, score, grade, spfLookupCount: spfLookups, checks, checkedAt: new Date().toISOString() }
}

// ---- 7. CommsShield & MCP Helpers ----

export function generateShieldSiteKeys(): { publicKey: string, secretKey: string } {
  if (typeof formsAny.generateShieldSiteKeys === 'function') return formsAny.generateShieldSiteKeys()
  return {
    publicKey: `cs_pk_${randomBytes(18).toString('base64url')}`,
    secretKey: `cs_sk_${randomBytes(24).toString('base64url')}`,
  }
}

export function issueShieldChallenge(secretKey: string, difficulty = 3): { nonce: string, difficulty: number, issuedAt: number, expiresAt: number, signature: string } {
  if (typeof formsAny.issueShieldChallenge === 'function') return formsAny.issueShieldChallenge(secretKey, difficulty)
  const nonce = randomBytes(16).toString('hex')
  const issuedAt = Math.floor(Date.now() / 1000)
  const expiresAt = issuedAt + 300
  const signature = createHmac('sha256', secretKey).update(`${nonce}.${difficulty}.${issuedAt}.${expiresAt}`).digest('hex')
  return { nonce, difficulty, issuedAt, expiresAt, signature }
}

export function signShieldToken(payload: Record<string, unknown>, secretKey: string): string {
  if (typeof formsAny.signShieldToken === 'function') return formsAny.signShieldToken(payload, secretKey)
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = createHmac('sha256', secretKey).update(encoded).digest('base64url')
  return `cst_${encoded}.${sig}`
}

export function verifyShieldToken(token: string, secretKey: string): { valid: true, payload: Record<string, any> } | { valid: false, reason: string } {
  if (typeof formsAny.verifyShieldToken === 'function') return formsAny.verifyShieldToken(token, secretKey)
  if (!token?.startsWith('cst_')) return { valid: false, reason: 'invalid_token' }
  const body = token.slice(4)
  const dot = body.lastIndexOf('.')
  if (dot <= 0) return { valid: false, reason: 'invalid_token' }
  const encoded = body.slice(0, dot)
  const sig = body.slice(dot + 1)
  const expected = createHmac('sha256', secretKey).update(encoded).digest('base64url')
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return { valid: false, reason: 'invalid_token' }
  const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<string, any>
  if (!payload.exp || Math.floor(Date.now() / 1000) > Number(payload.exp)) return { valid: false, reason: 'expired_token' }
  return { valid: true, payload }
}

export function verifyShieldPow(secretKey: string, challenge: { nonce: string, difficulty: number, issuedAt: number, expiresAt: number, signature: string }, solution: string): boolean {
  if (typeof formsAny.verifyShieldPow === 'function') return formsAny.verifyShieldPow(secretKey, challenge, solution)
  if (Math.floor(Date.now() / 1000) > challenge.expiresAt) return false
  const expected = createHmac('sha256', secretKey).update(`${challenge.nonce}.${challenge.difficulty}.${challenge.issuedAt}.${challenge.expiresAt}`).digest('hex')
  if (expected.length !== challenge.signature.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(challenge.signature))) return false
  return createHash('sha256').update(`${challenge.nonce}:${solution}`).digest('hex').startsWith('0'.repeat(challenge.difficulty))
}

export function buildMcpServerCard(options: { name: string, version: string, title: string, description: string, websiteUrl: string, endpointUrl: string }): Record<string, unknown> {
  if (typeof aiAny.buildMcpServerCard === 'function') return aiAny.buildMcpServerCard(options)
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: options.name,
    version: options.version,
    title: options.title,
    description: options.description,
    websiteUrl: options.websiteUrl,
    remotes: [{
      type: 'streamable-http',
      url: options.endpointUrl,
      headers: [{ name: 'Authorization', description: 'CommsHQ API key as a Bearer token.', isRequired: true, isSecret: true, value: 'Bearer {api_key}', variables: { api_key: { description: 'API key created in CommsHQ.', isRequired: true, isSecret: true } } }],
      supportedProtocolVersions: ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'],
    }],
  }
}

export function redactMcpSecrets<T>(value: T, allowKeys: ReadonlySet<string> = new Set()): T {
  if (typeof aiAny.redactMcpSecrets === 'function') return aiAny.redactMcpSecrets(value, allowKeys)
  const re = /^(?:secret|secret_key|webhook_secret|signing_secret|dkim_private_key|private_key|password|smtp_password|encrypted_secret)$/i
  if (Array.isArray(value)) return value.map(item => redactMcpSecrets(item, allowKeys)) as unknown as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (re.test(k) && !allowKeys.has(k)) continue
      out[k] = redactMcpSecrets(v, allowKeys)
    }
    return out as T
  }
  return value
}

export function parseDmarcRuaReport(input: string | Uint8Array): { orgName: string, reportId: string, domain: string, dateBegin: string, dateEnd: string, totals: { messages: number, passDkim: number, passSpf: number, aligned: number }, records: unknown[] } {
  if (typeof emailAny.parseDmarcRuaReport === 'function') return emailAny.parseDmarcRuaReport(input)
  const xml = typeof input === 'string' ? input : (input[0] === 0x1F && input[1] === 0x8B ? gunzipSync(Buffer.from(input)) : Buffer.from(input)).toString('utf8')
  const tag = (src: string, name: string) => new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i').exec(src)?.[1]?.trim() ?? ''
  const meta = tag(xml, 'report_metadata')
  const pub = tag(xml, 'policy_published')
  const records: Array<Record<string, unknown>> = []
  let messages = 0
  let passDkim = 0
  let passSpf = 0
  let aligned = 0
  for (const m of xml.matchAll(/<record>([\s\S]*?)<\/record>/gi)) {
    const r = m[1] ?? ''
    const c = Number(tag(r, 'count') || '0')
    const dkim = tag(tag(r, 'policy_evaluated'), 'dkim').toLowerCase()
    const spf = tag(tag(r, 'policy_evaluated'), 'spf').toLowerCase()
    messages += c
    if (dkim === 'pass') passDkim += c
    if (spf === 'pass') passSpf += c
    if (dkim === 'pass' || spf === 'pass') aligned += c
    records.push({ sourceIp: tag(r, 'source_ip'), count: c, dkim, spf })
  }
  const begin = Number(tag(meta, 'begin') || '0')
  const end = Number(tag(meta, 'end') || '0')
  return {
    orgName: tag(meta, 'org_name'),
    reportId: tag(meta, 'report_id'),
    domain: tag(pub, 'domain'),
    dateBegin: begin ? new Date(begin * 1000).toISOString() : new Date().toISOString(),
    dateEnd: end ? new Date(end * 1000).toISOString() : new Date().toISOString(),
    totals: { messages, passDkim, passSpf, aligned },
    records,
  }
}
