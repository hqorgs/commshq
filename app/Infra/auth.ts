import { createHash, randomBytes } from 'node:crypto'
import type { RequestInstance } from '@stacksjs/types'
import { resolveAuthenticatedMembership } from '@stacksjs/auth'
import { teamRequest } from '../Support/activeTeam'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { rateLimit } from '../Hq/limits'
import { apiError } from './errors'
import { evaluateNetworkPolicy } from './primitives'

/**
 * Unified API key + dashboard session authentication for CommsHQ's developer
 * email infrastructure (`/api/v1/*` and `/mcp`).
 *
 * Access scopes:
 * - `send_only` / `send`: send email, submit & inspect bulk sends, `whoami`
 * - `read_only` / `read`: read usage, status, analytics, clusters, domains, inboxes, templates, firewall
 * - `support`: lookup recipients, read analytics/status/events/suppressions, remove suppressions (PII-masked, access-logged)
 * - `full_access`: full team infrastructure management (secrets returned on create & to admins on show)
 */

export type InfraKeyScope = 'send_only' | 'read_only' | 'support' | 'full_access'

export interface InfraPrincipal {
  teamId: number
  teamUuid: string
  teamSuspended: boolean
  kycStatus: 'pending' | 'approved' | 'suspended'
  hasPaymentMethod: boolean
  scope: InfraKeyScope
  isAdmin: boolean
  userId: number | null
  userEmail: string | null
  keyId: string | null
  tenantId: number | null
  channel: 'api' | 'dashboard' | 'mcp'
}

export function hashInfraKey(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex')
}

export function generateInfraApiKey(scope: InfraKeyScope): { plaintext: string, hash: string, hint: string } {
  const prefixMap: Record<InfraKeyScope, string> = {
    send_only: 'chq_send',
    read_only: 'chq_read',
    support: 'chq_supp',
    full_access: 'chq_full',
  }
  const token = randomBytes(24).toString('base64url')
  const plaintext = `${prefixMap[scope]}_${token}`
  return {
    plaintext,
    hash: hashInfraKey(plaintext),
    hint: `${plaintext.slice(0, 14)}...`,
  }
}

function normalizeScope(rawKind: string): InfraKeyScope {
  switch (rawKind) {
    case 'send':
    case 'send_only':
      return 'send_only'
    case 'read':
    case 'read_only':
      return 'read_only'
    case 'support':
      return 'support'
    default:
      return 'full_access'
  }
}

function extractBearer(request: Request | RequestInstance): string | null {
  const raw = (request as Request).headers?.get?.('authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(raw.trim())
  return match?.[1]?.trim() || null
}

export function extractClientIp(request: Request | RequestInstance): string {
  const headers = (request as Request).headers
  const fwd = headers?.get?.('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]!.trim()
  return headers?.get?.('x-real-ip')?.trim() || headers?.get?.('cf-connecting-ip')?.trim() || '127.0.0.1'
}

export function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback
  if (typeof value !== 'string') return value as T
  try {
    return JSON.parse(value) as T
  }
  catch {
    return fallback
  }
}

/**
 * Resolve the team ID from a path parameter (numeric ID or UUID) and verify it
 * belongs to the authenticated principal's team (`404 team_mismatch` otherwise).
 */
export function verifyTeamParam(principal: InfraPrincipal, param: string | undefined): Response | null {
  if (!param) return null
  const clean = param.trim()
  if (clean === String(principal.teamId) || clean.toLowerCase() === principal.teamUuid.toLowerCase()) {
    return null
  }
  return apiError(404, { error: 'team_mismatch', message: 'The team id in the path does not match the authenticated team.' })
}

/**
 * Authenticate a request by Bearer API key first, falling back to dashboard
 * session auth when allowed (for CommsHQ dashboard UI calls).
 */
export async function authenticateInfraRequest(
  request: Request | RequestInstance,
  options: {
    requiredScopes?: readonly InfraKeyScope[]
    requireAdmin?: boolean
    allowSession?: boolean
    channel?: 'api' | 'mcp'
    teamParam?: string
    forbidWhenSuspended?: boolean
  } = {},
): Promise<InfraPrincipal | Response> {
  const bearer = extractBearer(request)
  const channel = options.channel ?? 'api'
  let principal: InfraPrincipal | null = null

  if (bearer && /^chq_(?:send|read|supp|full|live)_/.test(bearer)) {
    const keyHash = hashInfraKey(bearer)
    const rows = await sqlRun(
      `SELECT k.uuid AS key_uuid, k.team_id, k.kind, k.tenant_id, k.created_by, k.created_by_role, k.expires_at, k.revoked_at,
              t.uuid AS team_uuid, t.kyc_status, t.suspended_at, t.has_payment_method,
              u.email AS user_email
         FROM app_keys k
         JOIN teams t ON t.id = k.team_id
         LEFT JOIN users u ON u.id = k.created_by
        WHERE k.key_hash = ? LIMIT 1`,
      [keyHash],
    )
    const row = rows[0]
    if (!row || row.revoked_at) {
      return apiError(401, { error: 'Invalid token or no user signed in' })
    }
    if (row.expires_at && Date.parse(String(row.expires_at)) < Date.now()) {
      return apiError(401, { error: 'Invalid token or no user signed in' })
    }

    const scope = normalizeScope(String(row.kind ?? 'send'))
    const creatorRole = String(row.created_by_role ?? 'admin').toLowerCase()
    const isAdmin = scope === 'full_access' && ['owner', 'admin'].includes(creatorRole)
    const teamId = Number(row.team_id)

    // Per-key (300/min for REST, 600/min for MCP) and per-team (600/min) rate limits
    const keyLimit = channel === 'mcp' ? 600 : 300
    const keyRl = rateLimit(`infra:key:${String(row.key_uuid)}`, keyLimit, 60_000)
    if (!keyRl.ok) {
      return apiError(429, { error: 'rate_limited', message: 'API key rate limit exceeded.', retryable: true }, { 'Retry-After': String(keyRl.retryAfter) })
    }
    const teamRl = rateLimit(`infra:team:${teamId}`, 600, 60_000)
    if (!teamRl.ok) {
      return apiError(429, { error: 'rate_limited', message: 'Team API rate limit exceeded.', retryable: true }, { 'Retry-After': String(teamRl.retryAfter) })
    }

    // Team API IP CIDR / ASN network allowlist (SMTP credentials are exempt)
    const policyRow = (await sqlRun('SELECT enabled, allowed_cidrs, allowed_asns FROM team_network_policies WHERE team_id = ? LIMIT 1', [teamId]))[0]
    if (policyRow && Boolean(policyRow.enabled)) {
      const ip = extractClientIp(request)
      const asn = (request as Request).headers?.get?.('x-client-asn') ?? null
      const netVerdict = evaluateNetworkPolicy({
        enabled: true,
        allowedCidrs: parseJsonField<string[]>(policyRow.allowed_cidrs, []),
        allowedAsns: parseJsonField<string[]>(policyRow.allowed_asns, []),
      }, { ip, asn })
      if (!netVerdict.allowed) {
        return apiError(403, {
          error: 'network_not_allowed',
          message: 'Your IP address or ASN is not allowed by this team\'s API network policy.',
          ip: netVerdict.ip,
          asn: netVerdict.asn,
        })
      }
    }

    try {
      await sqlRun('UPDATE app_keys SET last_used_at = ? WHERE key_hash = ?', [new Date().toISOString(), keyHash])
    }
    catch { /* non-blocking touch */ }

    principal = {
      teamId,
      teamUuid: String(row.team_uuid ?? teamId),
      teamSuspended: Boolean(row.suspended_at),
      kycStatus: (String(row.kyc_status ?? 'pending') as InfraPrincipal['kycStatus']),
      hasPaymentMethod: Boolean(row.has_payment_method),
      scope,
      isAdmin,
      userId: row.created_by ? Number(row.created_by) : null,
      userEmail: row.user_email ? String(row.user_email) : null,
      keyId: String(row.key_uuid),
      tenantId: row.tenant_id ? Number(row.tenant_id) : null,
      channel,
    }
  }
  else if (options.allowSession !== false) {
    const resolved = await resolveAuthenticatedMembership(teamRequest(request as any)).catch(() => null)
    const user = typeof (request as RequestInstance).user === 'function' ? await (request as RequestInstance).user().catch(() => null) : null
    if (resolved && Number.isInteger(Number(resolved.teamId)) && Number(resolved.teamId) > 0) {
      const teamId = Number(resolved.teamId)
      const userId = Number((resolved as { userId?: unknown }).userId ?? (user as { id?: unknown })?.id ?? 0) || null
      const teamRow = (await sqlRun('SELECT uuid, kyc_status, suspended_at, has_payment_method FROM teams WHERE id = ? LIMIT 1', [teamId]))[0]
      if (teamRow) {
        const userRow = userId ? (await sqlRun('SELECT email FROM users WHERE id = ? LIMIT 1', [userId]))[0] : null
        const role = String(resolved.role ?? 'member').toLowerCase()
        const isAdmin = role === 'owner' || role === 'admin'
        const scope: InfraKeyScope = isAdmin ? 'full_access' : role === 'support' ? 'support' : 'read_only'
        principal = {
          teamId,
          teamUuid: String(teamRow.uuid ?? teamId),
          teamSuspended: Boolean(teamRow.suspended_at),
          kycStatus: (String(teamRow.kyc_status ?? 'pending') as InfraPrincipal['kycStatus']),
          hasPaymentMethod: Boolean(teamRow.has_payment_method),
          scope,
          isAdmin,
          userId,
          userEmail: userRow?.email ? String(userRow.email) : ((user as { email?: unknown })?.email ? String((user as { email?: unknown }).email) : null),
          keyId: null,
          tenantId: null,
          channel: 'dashboard',
        }
      }
    }
  }

  if (!principal) {
    return apiError(401, { error: 'Invalid token or no user signed in' })
  }

  if (options.teamParam) {
    const mismatch = verifyTeamParam(principal, options.teamParam)
    if (mismatch) return mismatch
  }

  if (options.requiredScopes && options.requiredScopes.length > 0 && !options.requiredScopes.includes(principal.scope)) {
    return apiError(403, { error: 'forbidden', message: `This key scope (${principal.scope}) cannot access this endpoint.` })
  }

  if (options.requireAdmin && !principal.isAdmin) {
    return apiError(404, { error: 'Not found' })
  }

  if (options.forbidWhenSuspended && principal.teamSuspended) {
    return apiError(403, { error: 'team_suspended', message: 'This account is suspended. Reads and deletes remain available.' })
  }

  return principal
}

/** Ensure a team always has a default tenant row and return it. */
export async function ensureDefaultTenant(teamId: number): Promise<{ id: number, uuid: string, name: string, slug: string, suspended: boolean, suppressHardBounces: boolean }> {
  const existing = (await sqlRun(
    'SELECT id, uuid, name, slug, suspended_at, suppress_hard_bounces FROM tenants WHERE team_id = ? AND is_default = ? LIMIT 1',
    [teamId, true],
  ))[0]
  if (existing) {
    return {
      id: Number(existing.id),
      uuid: String(existing.uuid),
      name: String(existing.name),
      slug: String(existing.slug),
      suspended: Boolean(existing.suspended_at),
      suppressHardBounces: Boolean(existing.suppress_hard_bounces),
    }
  }
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  await sqlRun(
    `INSERT INTO tenants (uuid, team_id, name, slug, is_default, suppress_hard_bounces, operator_held, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, teamId, 'Default', 'default', true, true, false, now, now],
  )
  const created = (await sqlRun('SELECT id FROM tenants WHERE uuid = ? LIMIT 1', [uuid]))[0]
  return { id: Number(created?.id ?? 0), uuid, name: 'Default', slug: 'default', suspended: false, suppressHardBounces: true }
}

/** Record an immutable compliance access-log entry for recipient lookups, unsuppressions, or outbound reads. */
export async function recordAccessLog(
  principal: InfraPrincipal,
  action: 'recipient_lookup' | 'suppression_remove' | 'suppression_bulk_remove' | 'outbound_read',
  target: string,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  const now = new Date().toISOString()
  try {
    await sqlRun(
      `INSERT INTO access_log_entries (uuid, team_id, actor_user_id, actor_key_id, channel, action, target, metadata, occurred_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?)`,
      [crypto.randomUUID(), principal.teamId, principal.userId, principal.keyId, principal.channel, action, target.slice(0, 255), JSON.stringify(metadata), now, now, now],
    )
  }
  catch { /* non-blocking audit log */ }
}

/**
 * KYC send-recipient gate: while `kycStatus === 'pending'`, outbound mail may
 * only reach active team member emails, live inbox addresses, and inbox
 * `forward_to` targets.
 */
export async function kycAllowedRecipients(teamId: number): Promise<Set<string>> {
  const [members, inboxes] = await Promise.all([
    sqlRun('SELECT u.email FROM team_members m JOIN users u ON u.id = m.user_id WHERE m.team_id = ? AND m.status = ?', [teamId, 'active']),
    sqlRun('SELECT address, forward_to FROM inboxes WHERE team_id = ? AND disabled_at IS NULL', [teamId]),
  ])
  const allowed = new Set<string>()
  for (const row of members) {
    if (row.email) allowed.add(String(row.email).trim().toLowerCase())
  }
  for (const row of inboxes) {
    if (row.address) allowed.add(String(row.address).trim().toLowerCase())
    if (row.forward_to) allowed.add(String(row.forward_to).trim().toLowerCase())
  }
  return allowed
}
