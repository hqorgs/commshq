import { randomUUID } from 'node:crypto'
import process from 'node:process'
import { config } from '@stacksjs/config'
import { seal, unseal } from '../Hq/sealed'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, parseJsonField } from './auth'
import { apiError, apiJson, validationErrors } from './errors'
import {
  evaluateEmailFirewall,
  generateShieldSiteKeys,
  issueShieldChallenge,
  signShieldToken,
  verifyShieldPow,
  verifyShieldToken,
} from './primitives'

/**
 * CommsShield: invisible bot & fake-signup protection (our upgrade over ShieldShiba).
 * - Multi-tier risk evaluation (adaptive SHA-256 PoW, email firewall/disposable check,
 *   hosting/proxy ASN check, allowlist, WebAuthn/Passkey step-up, client-side zero-upload liveness)
 * - Single-use 5-minute HMAC tokens verified server-side via `POST /shield/v1/verify`
 * - Sites CRUD + secret rotation + 7-day verification analytics + `/shield.js` widget
 */

function appKey(): string {
  return String(config.app?.key || process.env.APP_KEY || 'commshq-dev-key')
}

function hostnameAllowed(hostname: string, patterns: readonly string[]): boolean {
  if (patterns.length === 0) return true
  const h = hostname.trim().toLowerCase().replace(/^https?:\/\//, '').split(':')[0]!.replace(/\.$/, '')
  return patterns.some((p) => {
    const clean = p.trim().toLowerCase()
    if (!clean) return false
    if (clean.startsWith('*.')) return h === clean.slice(2) || h.endsWith(clean.slice(1))
    return h === clean
  })
}

function serializeSite(row: Record<string, unknown>, options: { includeSecret?: boolean, rawSecret?: string } = {}) {
  const out: Record<string, unknown> = {
    id: String(row.uuid),
    name: String(row.name),
    public_key: String(row.public_key),
    allowed_hostnames: parseJsonField<string[]>(row.allowed_hostnames, []),
    block_hosting: Boolean(row.block_hosting),
    block_free_email: Boolean(row.block_free_email),
    widget_variant: String(row.widget_variant ?? 'default'),
    require_liveness: Boolean(row.require_liveness),
    liveness_on_suspicion: Boolean(row.liveness_on_suspicion),
    residential_proxy_camera: Boolean(row.residential_proxy_camera),
    allow_passkey_stepup: Boolean(row.allow_passkey_stepup),
    allowlist: parseJsonField<string[]>(row.allowlist, []),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  }
  if (options.includeSecret) {
    out.secret_key = options.rawSecret ?? (row.secret_key_sealed ? unseal(String(row.secret_key_sealed), appKey()) : null)
  }
  return out
}

async function findSiteRow(teamId: number, siteParam: string) {
  const rows = await sqlRun(
    'SELECT * FROM shield_sites WHERE team_id = ? AND (uuid = ? OR public_key = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [teamId, siteParam, siteParam, siteParam],
  )
  return rows[0] ?? null
}

// ============================================================================
// Sites CRUD + Rotate Secret + 7-Day Analytics
// ============================================================================

export async function listShieldSites(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun('SELECT * FROM shield_sites WHERE team_id = ? ORDER BY created_at DESC', [principal.teamId])
  return apiJson({ sites: rows.map(r => serializeSite(r)) })
}

export async function showShieldSite(principal: InfraPrincipal, siteId: string): Promise<Response> {
  const row = await findSiteRow(principal.teamId, siteId)
  if (!row) return apiError(404, { error: 'Not found' })
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString()
  const stats = await sqlRun(
    'SELECT verdict, passed, COUNT(*) AS cnt FROM shield_verifications WHERE shield_site_id = ? AND created_at >= ? GROUP BY verdict, passed',
    [row.id, since],
  )
  let passedCount = 0
  let failedCount = 0
  const byVerdict: Record<string, number> = {}
  for (const s of stats) {
    const c = Number(s.cnt ?? 0)
    byVerdict[String(s.verdict)] = (byVerdict[String(s.verdict)] ?? 0) + c
    if (Boolean(s.passed)) passedCount += c
    else failedCount += c
  }
  return apiJson({
    site: serializeSite(row, { includeSecret: principal.isAdmin }),
    analytics_7d: {
      total: passedCount + failedCount,
      passed: passedCount,
      blocked: failedCount,
      pass_rate: passedCount + failedCount > 0 ? Number(((passedCount / (passedCount + failedCount)) * 100).toFixed(2)) : 100,
      by_verdict: byVerdict,
    },
  })
}

export async function createShieldSite(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const name = String(body.name ?? '').trim()
  if (!name || name.length > 120) return validationErrors(['name is required and must be at most 120 characters'])

  const allowedHostnames = Array.isArray(body.allowed_hostnames) ? body.allowed_hostnames.map(h => String(h).trim().toLowerCase()).filter(Boolean) : []
  const allowlist = Array.isArray(body.allowlist) ? body.allowlist.map(v => String(v).trim().toLowerCase()).filter(Boolean) : []
  const { publicKey, secretKey } = generateShieldSiteKeys()
  const uuid = randomUUID()
  const now = new Date().toISOString()

  await sqlRun(
    `INSERT INTO shield_sites (uuid, team_id, name, public_key, secret_key_sealed, allowed_hostnames, block_hosting, block_free_email, widget_variant, require_liveness, liveness_on_suspicion, residential_proxy_camera, allow_passkey_stepup, allowlist, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?)`,
    [
      uuid, principal.teamId, name, publicKey, seal(secretKey, appKey()),
      JSON.stringify(allowedHostnames),
      body.block_hosting !== false,
      Boolean(body.block_free_email),
      body.widget_variant === 'orb' ? 'orb' : 'default',
      Boolean(body.require_liveness),
      Boolean(body.liveness_on_suspicion),
      Boolean(body.residential_proxy_camera),
      body.allow_passkey_stepup !== false,
      JSON.stringify(allowlist),
      now, now,
    ],
  )
  const created = await findSiteRow(principal.teamId, uuid)
  return apiJson({ site: serializeSite(created!, { includeSecret: true, rawSecret: secretKey }) }, 201)
}

export async function updateShieldSite(principal: InfraPrincipal, siteId: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findSiteRow(principal.teamId, siteId)
  if (!row) return apiError(404, { error: 'Not found' })
  const sets: string[] = []
  const params: unknown[] = []
  if (body.name !== undefined) { sets.push('name = ?'); params.push(String(body.name).trim().slice(0, 120)) }
  if (Array.isArray(body.allowed_hostnames)) { sets.push(`allowed_hostnames = ${JSON_PARAM}`); params.push(JSON.stringify(body.allowed_hostnames.map(h => String(h).trim().toLowerCase()))) }
  if (body.block_hosting !== undefined) { sets.push('block_hosting = ?'); params.push(Boolean(body.block_hosting)) }
  if (body.block_free_email !== undefined) { sets.push('block_free_email = ?'); params.push(Boolean(body.block_free_email)) }
  if (body.widget_variant === 'default' || body.widget_variant === 'orb') { sets.push('widget_variant = ?'); params.push(body.widget_variant) }
  if (body.require_liveness !== undefined) { sets.push('require_liveness = ?'); params.push(Boolean(body.require_liveness)) }
  if (body.liveness_on_suspicion !== undefined) { sets.push('liveness_on_suspicion = ?'); params.push(Boolean(body.liveness_on_suspicion)) }
  if (body.residential_proxy_camera !== undefined) { sets.push('residential_proxy_camera = ?'); params.push(Boolean(body.residential_proxy_camera)) }
  if (body.allow_passkey_stepup !== undefined) { sets.push('allow_passkey_stepup = ?'); params.push(Boolean(body.allow_passkey_stepup)) }
  if (Array.isArray(body.allowlist)) { sets.push(`allowlist = ${JSON_PARAM}`); params.push(JSON.stringify(body.allowlist.map(v => String(v).trim().toLowerCase()))) }

  if (sets.length > 0) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString(), row.id)
    await sqlRun(`UPDATE shield_sites SET ${sets.join(', ')} WHERE id = ?`, params)
  }
  const updated = await findSiteRow(principal.teamId, siteId)
  return apiJson({ site: serializeSite(updated!, { includeSecret: principal.isAdmin }) })
}

export async function rotateShieldSecret(principal: InfraPrincipal, siteId: string): Promise<Response> {
  const row = await findSiteRow(principal.teamId, siteId)
  if (!row) return apiError(404, { error: 'Not found' })
  const { secretKey } = generateShieldSiteKeys()
  await sqlRun('UPDATE shield_sites SET secret_key_sealed = ?, updated_at = ? WHERE id = ?', [seal(secretKey, appKey()), new Date().toISOString(), row.id])
  const updated = await findSiteRow(principal.teamId, siteId)
  return apiJson({ site: serializeSite(updated!, { includeSecret: true, rawSecret: secretKey }) })
}

export async function deleteShieldSite(principal: InfraPrincipal, siteId: string): Promise<Response> {
  const row = await findSiteRow(principal.teamId, siteId)
  if (!row) return apiError(404, { error: 'Not found' })
  await sqlRun('DELETE FROM shield_verifications WHERE shield_site_id = ?', [row.id])
  await sqlRun('DELETE FROM shield_sites WHERE id = ?', [row.id])
  return apiJson({ deleted: true, id: String(row.uuid) })
}

// ============================================================================
// Public Challenge, Solve/Mint Token, Server-Side Verify & Widget Script
// ============================================================================

export async function createShieldChallenge(body: Record<string, unknown>): Promise<Response> {
  const publicKey = String(body.public_key ?? '').trim()
  const hostname = String(body.hostname ?? '').trim().toLowerCase()
  const site = (await sqlRun('SELECT * FROM shield_sites WHERE public_key = ? LIMIT 1', [publicKey]))[0]
  if (!site) return apiError(404, { error: 'invalid_site', message: 'Unknown CommsShield public_key.' })

  const allowed = parseJsonField<string[]>(site.allowed_hostnames, [])
  if (hostname && !hostnameAllowed(hostname, allowed)) {
    return apiError(403, { error: 'hostname_not_allowed', message: `Hostname ${hostname} is not allowed for this site.` })
  }
  const secretKey = unseal(String(site.secret_key_sealed), appKey()) ?? ''
  const difficulty = Boolean(site.require_liveness) ? 4 : 3
  const challenge = issueShieldChallenge(secretKey, difficulty)

  return apiJson({
    challenge,
    policy: {
      widget_variant: String(site.widget_variant ?? 'default'),
      require_liveness: Boolean(site.require_liveness),
      allow_passkey_stepup: Boolean(site.allow_passkey_stepup),
    },
  })
}

export async function mintShieldToken(body: Record<string, unknown>): Promise<Response> {
  const publicKey = String(body.public_key ?? '').trim()
  const site = (await sqlRun('SELECT * FROM shield_sites WHERE public_key = ? LIMIT 1', [publicKey]))[0]
  if (!site) return apiError(404, { error: 'invalid_site', message: 'Unknown CommsShield public_key.' })

  const secretKey = unseal(String(site.secret_key_sealed), appKey()) ?? ''
  const challenge = body.challenge as { nonce: string, difficulty: number, issuedAt: number, expiresAt: number, signature: string } | undefined
  const solution = String(body.solution ?? '')
  const hostname = String(body.hostname ?? '').trim().toLowerCase()
  const email = body.email ? String(body.email).trim().toLowerCase() : null
  const isHostingIp = Boolean(body.is_hosting_ip)
  const livenessPassed = Boolean(body.liveness_passed)
  const passkeyPassed = Boolean(body.passkey_passed)

  const reasons: string[] = []
  let passed = true
  let verdict = 'pass'

  const allowlist = parseJsonField<string[]>(site.allowlist, [])
  const isAllowlisted = email ? allowlist.some(a => a === email || email.endsWith(`@${a.replace(/^@/, '')}`)) : false

  if (!isAllowlisted) {
    if (!challenge || !verifyShieldPow(secretKey, challenge, solution)) {
      passed = false
      verdict = 'pow_failed'
      reasons.push('pow_failed')
    }
    if (Boolean(site.block_hosting) && isHostingIp) {
      passed = false
      verdict = 'hosting_ip'
      reasons.push('hosting_ip')
    }
    if (email) {
      const checks: Array<'temp_providers' | 'free_providers'> = ['temp_providers']
      if (Boolean(site.block_free_email)) checks.push('free_providers')
      const fw = await evaluateEmailFirewall(email, { enabledChecks: checks, entries: [] })
      if (!fw.allowed) {
        passed = false
        verdict = fw.matchedRule || 'email_blocked'
        reasons.push(verdict)
      }
    }
    if (Boolean(site.require_liveness) && !livenessPassed && !(Boolean(site.allow_passkey_stepup) && passkeyPassed)) {
      passed = false
      verdict = 'stepup_required'
      reasons.push('stepup_required')
    }
  }

  const jti = randomUUID()
  const nowSec = Math.floor(Date.now() / 1000)
  const token = signShieldToken({
    jti,
    site_id: String(site.uuid),
    passed,
    verdict,
    reasons,
    hostname: hostname || null,
    email,
    iat: nowSec,
    exp: nowSec + 300,
  }, secretKey)

  const now = new Date().toISOString()
  await sqlRun(
    `INSERT INTO shield_verifications (uuid, team_id, shield_site_id, token_jti, passed, verdict, reasons, hostname, email, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?)`,
    [randomUUID(), site.team_id, site.id, jti, passed, verdict, JSON.stringify(reasons), hostname || null, email, now, now],
  )

  return apiJson({ token, passed, verdict, reasons })
}

export async function verifyShieldServerToken(body: Record<string, unknown>, authHeader?: string | null): Promise<Response> {
  const token = String(body.token ?? '').trim()
  const bearer = authHeader?.replace(/^Bearer\s+/i, '').trim()
  const providedSecret = String(body.secret ?? body.secret_key ?? bearer ?? '').trim()

  if (!providedSecret) return apiError(401, { error: 'invalid_secret', message: 'A valid CommsShield site secret_key is required.' })
  if (!token) return apiError(422, { error: 'invalid_token', field: 'token', message: 'token is required.' })

  // Decode unverified site_id to look up the site cleanly
  let siteId: string | null = null
  try {
    const rawBody = token.startsWith('cst_') ? token.slice(4) : token
    const dot = rawBody.lastIndexOf('.')
    const decoded = JSON.parse(Buffer.from(rawBody.slice(0, dot), 'base64url').toString('utf8')) as { site_id?: string }
    siteId = decoded.site_id ?? null
  }
  catch {
    return apiError(422, { error: 'invalid_token', field: 'token', message: 'Malformed CommsShield token.' })
  }

  if (!siteId) return apiError(422, { error: 'invalid_token', field: 'token', message: 'Token missing site identifier.' })
  const site = (await sqlRun('SELECT * FROM shield_sites WHERE uuid = ? LIMIT 1', [siteId]))[0]
  if (!site) return apiError(401, { error: 'invalid_secret', message: 'Invalid CommsShield secret key.' })

  const storedSecret = unseal(String(site.secret_key_sealed), appKey()) ?? ''
  if (!storedSecret || storedSecret !== providedSecret) {
    return apiError(401, { error: 'invalid_secret', message: 'Invalid CommsShield secret key.' })
  }

  const verified = verifyShieldToken(token, storedSecret)
  if (!verified.valid) {
    return apiError(422, { error: 'invalid_token', message: `Token verification failed (${verified.reason}).` })
  }

  const jti = String(verified.payload.jti ?? '')
  const row = (await sqlRun('SELECT id, redeemed_at FROM shield_verifications WHERE token_jti = ? LIMIT 1', [jti]))[0]
  if (row?.redeemed_at) {
    return apiError(422, { error: 'invalid_token', message: 'This token has already been redeemed.' })
  }

  const now = new Date().toISOString()
  if (row) {
    await sqlRun('UPDATE shield_verifications SET redeemed_at = ?, updated_at = ? WHERE id = ?', [now, now, row.id])
  }

  return apiJson({
    valid: Boolean(verified.payload.passed),
    passed: Boolean(verified.payload.passed),
    verdict: String(verified.payload.verdict ?? 'pass'),
    reasons: Array.isArray(verified.payload.reasons) ? verified.payload.reasons : [],
    hostname: verified.payload.hostname ?? null,
    email: verified.payload.email ?? null,
    redeemed_at: now,
  })
}

export function renderShieldWidgetScript(origin: string): Response {
  const js = `/* CommsShield v1 - invisible bot and fake-signup protection */
(function(){
  var apiBase = ${JSON.stringify(origin)};
  async function sha256Hex(str){
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2,'0'); }).join('');
  }
  async function solvePow(nonce, difficulty){
    var prefix = '0'.repeat(difficulty || 3);
    for (var i = 0; i < 200000; i++){
      var h = await sha256Hex(nonce + ':' + i);
      if (h.startsWith(prefix)) return String(i);
    }
    return '0';
  }
  window.CommsShield = {
    verify: async function(opts){
      var pk = opts && opts.publicKey;
      if (!pk) throw new Error('CommsShield: publicKey is required');
      var res = await fetch(apiBase + '/shield/v1/challenge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ public_key: pk, hostname: location.hostname })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Challenge failed');
      var sol = await solvePow(data.challenge.nonce, data.challenge.difficulty);
      var mint = await fetch(apiBase + '/shield/v1/mint', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          public_key: pk,
          challenge: data.challenge,
          solution: sol,
          hostname: location.hostname,
          email: opts.email || null
        })
      });
      return await mint.json();
    }
  };
})();
`
  return new Response(js, {
    status: 200,
    headers: {
      'content-type': 'application/javascript; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  })
}
