import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { ensureDefaultTenant, generateInfraApiKey, type InfraKeyScope, type InfraPrincipal, parseJsonField } from './auth'
import { apiError, apiJson, validationErrors } from './errors'
import { assessPlannedSend, CLUSTER_PLANS, type ClusterPlanId, findBoostSku } from './plans'

/**
 * Multi-tenant core: Tenants, Sending Clusters, 24-hour Capacity Boosts,
 * Cluster SMTP Credentials, Planned Sends, Team Status, Network Policies, and Scoped API Keys.
 */

function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'tenant'
}

export function hashSmtpPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 32).toString('hex')
  return `scrypt:${salt}:${derived}`
}

export function verifySmtpPassword(password: string, stored: string): boolean {
  const parts = stored.split(':')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const derived = scryptSync(password, parts[1]!, 32)
  const expected = Buffer.from(parts[2]!, 'hex')
  return derived.length === expected.length && timingSafeEqual(derived, expected)
}

// ============================================================================
// Tenants
// ============================================================================

function serializeTenant(row: Record<string, unknown>) {
  return {
    id: String(row.uuid),
    name: String(row.name),
    slug: String(row.slug),
    suspended: Boolean(row.suspended_at),
    suppress_hard_bounces: Boolean(row.suppress_hard_bounces),
  }
}

export async function resolveTenantRow(teamId: number, idOrSlug?: string | null): Promise<Record<string, unknown> | null> {
  if (!idOrSlug || idOrSlug.trim() === '' || idOrSlug.trim().toLowerCase() === 'default') {
    const def = await ensureDefaultTenant(teamId)
    return (await sqlRun('SELECT * FROM tenants WHERE id = ? LIMIT 1', [def.id]))[0] ?? null
  }
  const needle = idOrSlug.trim()
  return (await sqlRun(
    'SELECT * FROM tenants WHERE team_id = ? AND (uuid = ? OR slug = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [teamId, needle, needle.toLowerCase(), needle],
  ))[0] ?? null
}

export async function listTenants(principal: InfraPrincipal): Promise<Response> {
  await ensureDefaultTenant(principal.teamId)
  const rows = await sqlRun(
    'SELECT * FROM tenants WHERE team_id = ? AND is_default = ? ORDER BY created_at ASC',
    [principal.teamId, false],
  )
  return apiJson(rows.map(serializeTenant))
}

export async function createTenant(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.tenant && typeof body.tenant === 'object' ? body.tenant : body) as Record<string, unknown>
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (!name || name.length > 120) return validationErrors(['Name is required and must be at most 120 characters'])
  const slug = typeof input.slug === 'string' && input.slug.trim() ? slugify(input.slug) : slugify(name)
  if (slug === 'default') return validationErrors(['Slug "default" is reserved'])
  const existing = await sqlRun('SELECT id FROM tenants WHERE team_id = ? AND slug = ? LIMIT 1', [principal.teamId, slug])
  if (existing.length > 0) return apiError(422, { error: 'slug_taken', field: 'slug', message: `Tenant slug "${slug}" already exists` })

  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  const suppressHardBounces = input.suppress_hard_bounces !== false
  await sqlRun(
    `INSERT INTO tenants (uuid, team_id, name, slug, is_default, suppress_hard_bounces, operator_held, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, name, slug, false, suppressHardBounces, false, now, now],
  )
  const created = (await sqlRun('SELECT * FROM tenants WHERE uuid = ? LIMIT 1', [uuid]))[0]!
  return apiJson(serializeTenant(created), 201)
}

export async function showTenant(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await resolveTenantRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  return apiJson(serializeTenant(row))
}

export async function updateTenant(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await resolveTenantRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const input = (body.tenant && typeof body.tenant === 'object' ? body.tenant : body) as Record<string, unknown>
  const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 120) : String(row.name)
  const suppressHardBounces = typeof input.suppress_hard_bounces === 'boolean' ? input.suppress_hard_bounces : Boolean(row.suppress_hard_bounces)
  await sqlRun(
    'UPDATE tenants SET name = ?, suppress_hard_bounces = ?, updated_at = ? WHERE id = ?',
    [name, suppressHardBounces, new Date().toISOString(), Number(row.id)],
  )
  const updated = (await sqlRun('SELECT * FROM tenants WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(serializeTenant(updated))
}

export async function suspendTenant(principal: InfraPrincipal, id: string, reason?: string): Promise<Response> {
  const row = await resolveTenantRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const now = new Date().toISOString()
  await sqlRun('UPDATE tenants SET suspended_at = ?, suspended_reason = ?, updated_at = ? WHERE id = ?', [now, reason || 'Suspended by team admin', now, Number(row.id)])
  const updated = (await sqlRun('SELECT * FROM tenants WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(serializeTenant(updated))
}

export async function resumeTenant(principal: InfraPrincipal, id: string): Promise<Response> {
  if (principal.teamSuspended) return apiError(403, { error: 'team_suspended', message: 'Cannot resume tenant while the team is suspended.' })
  const row = await resolveTenantRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  if (Boolean(row.operator_held)) return apiError(403, { error: 'operator_hold', message: 'This tenant was paused by the CommsHQ abuse team. Contact support.' })
  await sqlRun('UPDATE tenants SET suspended_at = NULL, suspended_reason = NULL, updated_at = ? WHERE id = ?', [new Date().toISOString(), Number(row.id)])
  const updated = (await sqlRun('SELECT * FROM tenants WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(serializeTenant(updated))
}

export async function deleteTenant(principal: InfraPrincipal, id: string, destinationTenantId?: string): Promise<Response> {
  const row = await resolveTenantRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  if (Boolean(row.is_default)) return apiError(422, { error: 'invalid', message: 'The default tenant cannot be deleted.' })

  const dest = destinationTenantId
    ? await resolveTenantRow(principal.teamId, destinationTenantId)
    : await resolveTenantRow(principal.teamId, 'default')
  if (!dest || Number(dest.id) === Number(row.id)) {
    return apiError(422, { error: 'invalid', field: 'destination_tenant_id', message: 'Invalid destination tenant.' })
  }

  const tenantDbId = Number(row.id)
  const destDbId = Number(dest.id)
  const now = new Date().toISOString()
  await sqlRun('DELETE FROM cluster_smtp_credentials WHERE tenant_id = ?', [tenantDbId])
  await sqlRun('UPDATE sender_domains SET tenant_id = ?, updated_at = ? WHERE team_id = ? AND tenant_id = ?', [destDbId, now, principal.teamId, tenantDbId])
  await sqlRun('UPDATE inboxes SET tenant_id = ?, updated_at = ? WHERE team_id = ? AND tenant_id = ?', [destDbId, now, principal.teamId, tenantDbId])
  await sqlRun('DELETE FROM tenants WHERE id = ?', [tenantDbId])
  return apiJson({ deleted: true, id: String(row.uuid), moved_to_tenant_id: String(dest.uuid) })
}

// ============================================================================
// Clusters & Boosts & SMTP Credentials
// ============================================================================

export async function serializeCluster(row: Record<string, unknown>, now: Date = new Date()): Promise<Record<string, unknown>> {
  const clusterId = Number(row.id)
  const nowIso = now.toISOString()
  const cutoff12h = new Date(now.getTime() - 12 * 3_600_000).toISOString()

  const [boosts, ips, pools, refused] = await Promise.all([
    sqlRun(
      `SELECT * FROM cluster_boosts WHERE sending_cluster_id = ? AND status IN (?, ?) AND ends_at > ? ORDER BY starts_at ASC LIMIT 1`,
      [clusterId, 'active', 'scheduled', nowIso],
    ),
    sqlRun(
      `SELECT i.uuid, i.address, i.status, i.kind, i.classification, a.weight, i.provider, i.egress_down_since
         FROM cluster_ip_assignments a JOIN sending_ips i ON i.id = a.sending_ip_id
        WHERE a.sending_cluster_id = ? ORDER BY a.weight DESC`,
      [clusterId],
    ),
    sqlRun(
      `SELECT p.uuid AS id, p.name FROM cluster_ip_pools cp JOIN ip_pools p ON p.id = cp.ip_pool_id WHERE cp.sending_cluster_id = ?`,
      [clusterId],
    ),
    sqlRun(
      `SELECT smtp_username, reason, count, first_at, last_at FROM refused_send_windows
        WHERE sending_cluster_id = ? AND last_at >= ? ORDER BY last_at DESC LIMIT 50`,
      [clusterId, cutoff12h],
    ),
  ])

  const boostRow = boosts[0]
  const boostActive = Boolean(boostRow && Date.parse(String(boostRow.starts_at)) <= now.getTime() && Date.parse(String(boostRow.ends_at)) > now.getTime())
  const baseHr = Number(row.base_emails_per_hour ?? 100)
  const baseDay = Number(row.base_emails_per_day ?? 600)
  const activeHr = boostActive ? Math.max(baseHr, Number(boostRow!.emails_per_hour)) : baseHr
  const activeDay = boostActive ? Math.max(baseDay, Number(boostRow!.emails_per_day)) : baseDay

  const primaryIp = ips[0]
  return {
    id: String(row.uuid),
    name: String(row.name),
    region: String(row.region ?? 'us'),
    size: String(row.size ?? 'small'),
    plan: String(row.plan ?? 'nano'),
    emails_per_hour: activeHr,
    emails_per_day: activeDay,
    base_emails_per_hour: baseHr,
    base_emails_per_day: baseDay,
    boost: boostRow
      ? {
          id: String(boostRow.uuid),
          target_plan: String(boostRow.target_plan),
          emails_per_hour: Number(boostRow.emails_per_hour),
          emails_per_day: Number(boostRow.emails_per_day),
          status: boostActive ? 'active' : String(boostRow.status),
          source: String(boostRow.source),
          starts_at: String(boostRow.starts_at),
          ends_at: String(boostRow.ends_at),
        }
      : null,
    auto_boost: {
      sku: row.auto_boost_sku ? String(row.auto_boost_sku) : null,
      monthly_limit: Number(row.auto_boost_monthly_limit ?? 3),
      used_this_month: Number(row.auto_boost_used_this_month ?? 0),
    },
    ip_assignment: String(row.ip_assignment ?? 'shared'),
    desired_status: String(row.desired_status ?? 'active'),
    status: String(row.status ?? 'active'),
    smtp_endpoint: String(row.smtp_endpoint ?? 'smtp.commshq.org:587'),
    http_endpoint: String(row.http_endpoint ?? 'inject.commshq.org:443'),
    classification: String(row.classification ?? 'transactional'),
    assigned_ip: primaryIp ? { address: String(primaryIp.address), status: String(primaryIp.status) } : null,
    sending_ips: ips.map(ip => ({
      id: String(ip.uuid),
      address: String(ip.address),
      status: String(ip.status),
      kind: String(ip.kind),
      classification: String(ip.classification),
      weight: Number(ip.weight),
      provider: ip.provider ? String(ip.provider) : null,
      egress_down_since: ip.egress_down_since ? String(ip.egress_down_since) : null,
    })),
    ip_pools: pools.map(p => ({ id: String(p.id), name: String(p.name) })),
    warmup_overflow: Boolean(row.warmup_overflow ?? true),
    sending_ready: Boolean(row.sending_ready) && String(row.status) === 'active',
    refused_sends: refused.map(r => ({
      smtp_username: String(r.smtp_username),
      reason: String(r.reason),
      count: Number(r.count),
      first_at: String(r.first_at),
      last_at: String(r.last_at),
    })),
  }
}

export async function findClusterRow(teamId: number, id: string): Promise<Record<string, unknown> | null> {
  return (await sqlRun(
    'SELECT * FROM sending_clusters WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [teamId, id.trim(), id.trim()],
  ))[0] ?? null
}

export async function listClusters(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    'SELECT * FROM sending_clusters WHERE team_id = ? AND status != ? ORDER BY created_at ASC',
    [principal.teamId, 'deprovisioned'],
  )
  return apiJson(await Promise.all(rows.map(r => serializeCluster(r))))
}

export async function createCluster(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.cluster && typeof body.cluster === 'object' ? body.cluster : body) as Record<string, unknown>
  const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 120) : ''
  if (!name) return validationErrors(['Cluster name is required'])

  const classification = String(input.classification ?? 'transactional').toLowerCase()
  if (classification !== 'transactional' && classification !== 'bulk') {
    return apiError(422, { error: 'invalid', field: 'classification', message: 'classification must be transactional or bulk' })
  }

  const rawRegion = String(input.region ?? 'us').toLowerCase()
  const region = rawRegion === 'eu' && classification === 'transactional' ? 'eu' : 'us'
  const planId = String(input.plan ?? 'nano').toLowerCase() as ClusterPlanId
  const planSpec = CLUSTER_PLANS[planId]
  if (!planSpec || !planSpec.apiCreatable) {
    return apiError(422, { error: 'invalid', field: 'plan', message: 'plan must be nano, micro, small, medium, large, or xl' })
  }

  const existingLive = await sqlRun(
    'SELECT id FROM sending_clusters WHERE team_id = ? AND status != ?',
    [principal.teamId, 'deprovisioned'],
  )
  if (principal.kycStatus === 'pending' && existingLive.length >= 1) {
    return apiError(403, { error: 'kyc_required', message: 'Accounts pending production approval may create one shared cluster.' })
  }

  const defTenant = await ensureDefaultTenant(principal.teamId)
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  const smtpHost = region === 'eu' ? 'eu-smtp.commshq.org:587' : 'smtp.commshq.org:587'
  const httpHost = region === 'eu' ? 'eu-inject.commshq.org:443' : 'inject.commshq.org:443'

  await sqlRun(
    `INSERT INTO sending_clusters (uuid, team_id, name, classification, region, plan, size, base_emails_per_hour, base_emails_per_day, ip_assignment, desired_status, status, warmup_overflow, auto_boost_monthly_limit, auto_boost_used_this_month, smtp_endpoint, http_endpoint, sending_ready, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, name, classification, region, planSpec.id, String(input.size ?? 'small'), planSpec.emailsPerHour, planSpec.emailsPerDay, 'shared', 'active', 'active', true, 3, 0, smtpHost, httpHost, true, now, now],
  )
  const clusterRow = (await sqlRun('SELECT * FROM sending_clusters WHERE uuid = ? LIMIT 1', [uuid]))[0]!
  const clusterDbId = Number(clusterRow.id)

  // Issue default SMTP credential (password intentionally omitted on cluster create)
  const defaultUsername = `smtp_${randomBytes(8).toString('hex')}`
  const defaultPassword = randomBytes(24).toString('base64url')
  await sqlRun(
    `INSERT INTO cluster_smtp_credentials (uuid, team_id, sending_cluster_id, tenant_id, username, password_hash, allow_auth_login, enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), principal.teamId, clusterDbId, defTenant.id, defaultUsername, hashSmtpPassword(defaultPassword), false, true, now, now],
  )

  // Attach an available shared IP of matching class if one exists in inventory
  const sharedIp = (await sqlRun(
    'SELECT id FROM sending_ips WHERE kind = ? AND classification = ? AND region = ? AND status = ? LIMIT 1',
    ['shared', classification, region, 'active'],
  ))[0]
  if (sharedIp) {
    await sqlRun(
      `INSERT INTO cluster_ip_assignments (uuid, sending_cluster_id, sending_ip_id, weight, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), clusterDbId, Number(sharedIp.id), 100, now, now],
    )
  }

  return apiJson(await serializeCluster(clusterRow), 201)
}

export async function showCluster(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  return apiJson(await serializeCluster(row))
}

export async function updateCluster(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  if (String(row.status) === 'deprovisioned') return apiError(422, { error: 'archived', message: 'Cluster is deprovisioned' })

  const input = (body.cluster && typeof body.cluster === 'object' ? body.cluster : body) as Record<string, unknown>
  if (input.region && String(input.region).toLowerCase() !== String(row.region).toLowerCase()) {
    return apiError(422, { error: 'invalid', field: 'region', message: 'A cluster cannot move between us and eu regions' })
  }

  let plan = String(row.plan) as ClusterPlanId
  let baseHr = Number(row.base_emails_per_hour)
  let baseDay = Number(row.base_emails_per_day)

  if (input.plan && String(input.plan).toLowerCase() !== plan) {
    const activeBoosts = await sqlRun(
      'SELECT id FROM cluster_boosts WHERE sending_cluster_id = ? AND status IN (?, ?) AND ends_at > ? LIMIT 1',
      [Number(row.id), 'active', 'scheduled', new Date().toISOString()],
    )
    if (activeBoosts.length > 0) {
      return apiError(422, { error: 'invalid', field: 'plan', message: 'Cannot change plan while a capacity boost is active or scheduled' })
    }
    const nextPlan = CLUSTER_PLANS[String(input.plan).toLowerCase() as ClusterPlanId]
    if (!nextPlan || !nextPlan.apiCreatable) {
      return apiError(422, { error: 'invalid', field: 'plan', message: 'plan must be nano, micro, small, medium, large, or xl' })
    }
    plan = nextPlan.id
    baseHr = nextPlan.emailsPerHour
    baseDay = nextPlan.emailsPerDay
  }

  const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 120) : String(row.name)
  const size = typeof input.size === 'string' && input.size.trim() ? input.size.trim().slice(0, 40) : String(row.size)
  const warmupOverflow = typeof input.warmup_overflow === 'boolean' ? input.warmup_overflow : Boolean(row.warmup_overflow)

  await sqlRun(
    'UPDATE sending_clusters SET name = ?, size = ?, plan = ?, base_emails_per_hour = ?, base_emails_per_day = ?, warmup_overflow = ?, updated_at = ? WHERE id = ?',
    [name, size, plan, baseHr, baseDay, warmupOverflow, new Date().toISOString(), Number(row.id)],
  )
  const updated = (await sqlRun('SELECT * FROM sending_clusters WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeCluster(updated))
}

export async function setClusterLifecycle(
  principal: InfraPrincipal,
  id: string,
  action: 'suspend' | 'resume' | 'reactivate' | 'delete',
): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const clusterDbId = Number(row.id)
  const now = new Date().toISOString()

  if (action === 'delete') {
    await sqlRun('UPDATE sending_clusters SET status = ?, desired_status = ?, sending_ready = ?, updated_at = ? WHERE id = ?', ['deprovisioned', 'deprovisioned', false, now, clusterDbId])
    await sqlRun('UPDATE cluster_smtp_credentials SET enabled = ?, updated_at = ? WHERE sending_cluster_id = ?', [false, now, clusterDbId])
    return apiJson({ deleted: true, id: String(row.uuid) })
  }
  if (action === 'suspend') {
    await sqlRun('UPDATE sending_clusters SET status = ?, desired_status = ?, sending_ready = ?, updated_at = ? WHERE id = ?', ['suspended', 'suspended', false, now, clusterDbId])
  }
  else {
    await sqlRun('UPDATE sending_clusters SET status = ?, desired_status = ?, sending_ready = ?, updated_at = ? WHERE id = ?', ['active', 'active', true, now, clusterDbId])
  }
  const updated = (await sqlRun('SELECT * FROM sending_clusters WHERE id = ? LIMIT 1', [clusterDbId]))[0]!
  return apiJson(await serializeCluster(updated))
}

export async function buyClusterBoost(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  if (String(row.status) !== 'active') return apiError(422, { error: 'archived', message: 'Cluster must be active to boost' })

  const target = String(body.target_plan ?? body.to_plan ?? body.sku ?? '')
  const sku = findBoostSku(String(row.plan), target)
  if (!sku) return apiError(422, { error: 'invalid', field: 'target_plan', message: `No boost SKU available from plan "${String(row.plan)}" to "${target}"` })

  const startsAt = body.starts_at ? new Date(String(body.starts_at)) : new Date()
  if (Number.isNaN(startsAt.getTime())) return apiError(422, { error: 'invalid', field: 'starts_at', message: 'Invalid starts_at timestamp' })
  const endsAt = new Date(startsAt.getTime() + 86_400_000)
  const now = new Date()
  const status = startsAt.getTime() > now.getTime() + 5000 ? 'scheduled' : 'active'

  await sqlRun(
    `INSERT INTO cluster_boosts (uuid, team_id, sending_cluster_id, target_plan, emails_per_hour, emails_per_day, price_cents, status, source, starts_at, ends_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), principal.teamId, Number(row.id), sku.toPlan, sku.emailsPerHour, sku.emailsPerDay, sku.priceCents, status, 'manual', startsAt.toISOString(), endsAt.toISOString(), now.toISOString(), now.toISOString()],
  )
  return apiJson(await serializeCluster(row), 201)
}

export async function extendClusterBoost(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const active = (await sqlRun(
    'SELECT * FROM cluster_boosts WHERE sending_cluster_id = ? AND status = ? AND ends_at > ? ORDER BY ends_at DESC LIMIT 1',
    [Number(row.id), 'active', new Date().toISOString()],
  ))[0]
  if (!active) return apiError(422, { error: 'invalid', message: 'No active boost to extend' })
  const nextEnd = new Date(Date.parse(String(active.ends_at)) + 86_400_000).toISOString()
  await sqlRun('UPDATE cluster_boosts SET ends_at = ?, updated_at = ? WHERE id = ?', [nextEnd, new Date().toISOString(), Number(active.id)])
  return apiJson(await serializeCluster(row))
}

export async function cancelClusterBoost(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const scheduled = (await sqlRun(
    'SELECT id FROM cluster_boosts WHERE sending_cluster_id = ? AND status = ? LIMIT 1',
    [Number(row.id), 'scheduled'],
  ))[0]
  if (!scheduled) return apiError(422, { error: 'invalid', message: 'No scheduled boost to cancel' })
  await sqlRun('UPDATE cluster_boosts SET status = ?, updated_at = ? WHERE id = ?', ['cancelled', new Date().toISOString(), Number(scheduled.id)])
  return apiJson(await serializeCluster(row))
}

export async function updateClusterAutoBoost(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findClusterRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const rawSku = body.sku === null || body.sku === '' ? null : String(body.sku ?? '')
  if (rawSku && !findBoostSku(String(row.plan), rawSku)) {
    return apiError(422, { error: 'invalid', field: 'sku', message: `Invalid auto-boost sku for plan ${String(row.plan)}` })
  }
  const limit = body.monthly_limit !== undefined ? Math.max(0, Math.min(31, Number(body.monthly_limit))) : Number(row.auto_boost_monthly_limit ?? 3)
  await sqlRun('UPDATE sending_clusters SET auto_boost_sku = ?, auto_boost_monthly_limit = ?, updated_at = ? WHERE id = ?', [rawSku, limit, new Date().toISOString(), Number(row.id)])
  const updated = (await sqlRun('SELECT * FROM sending_clusters WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeCluster(updated))
}

export async function createSmtpCredential(principal: InfraPrincipal, clusterId: string, body: Record<string, unknown>): Promise<Response> {
  const cluster = await findClusterRow(principal.teamId, clusterId)
  if (!cluster) return apiError(404, { error: 'Not found' })
  const tenant = await resolveTenantRow(principal.teamId, body.tenant_id ? String(body.tenant_id) : (body.tenant ? String(body.tenant) : 'default'))
  if (!tenant) return apiError(422, { error: 'invalid', field: 'tenant_id', message: 'Unknown tenant' })

  const username = `smtp_${randomBytes(8).toString('hex')}`
  const password = `chq_smtp_${randomBytes(24).toString('base64url')}`
  const allowAuthLogin = Boolean(body.allow_auth_login)
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  await sqlRun(
    `INSERT INTO cluster_smtp_credentials (uuid, team_id, sending_cluster_id, tenant_id, username, password_hash, allow_auth_login, enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, Number(cluster.id), Number(tenant.id), username, hashSmtpPassword(password), allowAuthLogin, true, now, now],
  )
  return apiJson({
    id: uuid,
    username,
    password,
    allow_auth_login: allowAuthLogin,
    tenant_id: String(tenant.uuid),
    tenant: String(tenant.slug),
    cluster_id: String(cluster.uuid),
  }, 201)
}

export async function toggleSmtpCredential(principal: InfraPrincipal, clusterId: string, credId: string, enabled: boolean): Promise<Response> {
  const cluster = await findClusterRow(principal.teamId, clusterId)
  if (!cluster) return apiError(404, { error: 'Not found' })
  const cred = (await sqlRun(
    'SELECT * FROM cluster_smtp_credentials WHERE team_id = ? AND sending_cluster_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [principal.teamId, Number(cluster.id), credId, credId],
  ))[0]
  if (!cred) return apiError(404, { error: 'Not found' })
  await sqlRun('UPDATE cluster_smtp_credentials SET enabled = ?, updated_at = ? WHERE id = ?', [enabled, new Date().toISOString(), Number(cred.id)])
  return apiJson({ id: String(cred.uuid), username: String(cred.username), enabled, cluster_id: String(cluster.uuid) })
}

// ============================================================================
// Planned Sends, Team Status, Network Policy & Scoped API Keys
// ============================================================================

export async function listPlannedSends(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    `SELECT p.*, c.uuid AS cluster_uuid FROM planned_sends p
       JOIN sending_clusters c ON c.id = p.sending_cluster_id
      WHERE p.team_id = ? AND p.status = ? ORDER BY p.scheduled_for ASC`,
    [principal.teamId, 'open'],
  )
  return apiJson(rows.map(r => ({
    id: String(r.uuid),
    name: String(r.name),
    cluster_id: String(r.cluster_uuid),
    volume_per_hour: Number(r.volume_per_hour),
    scheduled_for: String(r.scheduled_for),
    status: String(r.status),
    assessment: parseJsonField(r.assessment, {}),
  })))
}

export async function createPlannedSend(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.planned_send && typeof body.planned_send === 'object' ? body.planned_send : body) as Record<string, unknown>
  const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 160) : ''
  const volumePerHour = Number(input.volume_per_hour)
  const scheduledFor = input.scheduled_for ? new Date(String(input.scheduled_for)) : null
  const cluster = input.cluster_id ? await findClusterRow(principal.teamId, String(input.cluster_id)) : null
  if (!name || !cluster || !Number.isFinite(volumePerHour) || volumePerHour < 1 || !scheduledFor || Number.isNaN(scheduledFor.getTime())) {
    return validationErrors(['name, cluster_id, volume_per_hour (>= 1), and valid scheduled_for are required'])
  }
  const assessment = assessPlannedSend(String(cluster.plan) as ClusterPlanId, volumePerHour)
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  await sqlRun(
    `INSERT INTO planned_sends (uuid, team_id, sending_cluster_id, name, volume_per_hour, scheduled_for, status, assessment, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?)`,
    [uuid, principal.teamId, Number(cluster.id), name, Math.round(volumePerHour), scheduledFor.toISOString(), 'open', JSON.stringify(assessment), now, now],
  )
  return apiJson({
    id: uuid,
    name,
    cluster_id: String(cluster.uuid),
    volume_per_hour: Math.round(volumePerHour),
    scheduled_for: scheduledFor.toISOString(),
    status: 'open',
    assessment,
  }, 201)
}

export async function cancelPlannedSend(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = (await sqlRun('SELECT id, uuid FROM planned_sends WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, id, id]))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  await sqlRun('UPDATE planned_sends SET status = ?, updated_at = ? WHERE id = ?', ['cancelled', new Date().toISOString(), Number(row.id)])
  return apiJson({ id: String(row.uuid), status: 'cancelled' })
}

export async function teamSendingStatus(principal: InfraPrincipal): Promise<Response> {
  const [clusters, heldTenants] = await Promise.all([
    sqlRun('SELECT * FROM sending_clusters WHERE team_id = ? AND status = ?', [principal.teamId, 'active']),
    sqlRun('SELECT uuid, name, slug, suspended_reason, operator_held FROM tenants WHERE team_id = ? AND (suspended_at IS NOT NULL OR operator_held = ?)', [principal.teamId, true]),
  ])
  const now = new Date()
  const hourAgo = new Date(now.getTime() - 3_600_000).toISOString()
  const dayAgo = new Date(now.getTime() - 86_400_000).toISOString()
  const clustersAtCap: Array<Record<string, unknown>> = []

  for (const c of clusters) {
    const serialized = await serializeCluster(c, now)
    const hrCount = Number((await sqlRun('SELECT COUNT(*) AS cnt FROM message_events WHERE sending_cluster_id = ? AND event_type = ? AND occurred_at >= ?', [Number(c.id), 'processed', hourAgo]))[0]?.cnt ?? 0)
    const dayCount = Number((await sqlRun('SELECT COUNT(*) AS cnt FROM message_events WHERE sending_cluster_id = ? AND event_type = ? AND occurred_at >= ?', [Number(c.id), 'processed', dayAgo]))[0]?.cnt ?? 0)
    const hrCap = Number(serialized.emails_per_hour)
    const dayCap = Number(serialized.emails_per_day)
    if (hrCount >= hrCap || dayCount >= dayCap) {
      clustersAtCap.push({
        cluster_id: String(c.uuid),
        name: String(c.name),
        sent_last_hour: hrCount,
        emails_per_hour: hrCap,
        sent_last_day: dayCount,
        emails_per_day: dayCap,
      })
    }
  }

  return apiJson({
    suspended: principal.teamSuspended,
    kyc_status: principal.kycStatus,
    clusters_at_cap: clustersAtCap,
    held_tenants: heldTenants.map(t => ({
      id: String(t.uuid),
      name: String(t.name),
      slug: String(t.slug),
      operator_held: Boolean(t.operator_held),
      reason: t.suspended_reason ? String(t.suspended_reason) : null,
    })),
  })
}

export async function createScopedApiKey(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 120) : 'API key'
  const rawScope = String(body.scope ?? body.kind ?? 'send_only').toLowerCase()
  const validScopes: InfraKeyScope[] = ['send_only', 'read_only', 'support', 'full_access']
  if (!validScopes.includes(rawScope as InfraKeyScope)) {
    return apiError(422, { error: 'invalid', field: 'scope', message: 'scope must be send_only, read_only, support, or full_access' })
  }
  const scope = rawScope as InfraKeyScope
  const tenant = body.tenant_id ? await resolveTenantRow(principal.teamId, String(body.tenant_id)) : null
  const { plaintext, hash, hint } = generateInfraApiKey(scope)
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()

  // Ensure a connected_app exists to satisfy FK when app_keys requires connected_app_id
  let appRow = (await sqlRun('SELECT id FROM connected_apps WHERE team_id = ? ORDER BY id ASC LIMIT 1', [principal.teamId]))[0]
  if (!appRow) {
    await sqlRun(
      'INSERT INTO connected_apps (uuid, team_id, name, name_key, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [crypto.randomUUID(), principal.teamId, 'API', 'api', principal.userId, now, now],
    )
    appRow = (await sqlRun('SELECT id FROM connected_apps WHERE team_id = ? ORDER BY id ASC LIMIT 1', [principal.teamId]))[0]
  }

  await sqlRun(
    `INSERT INTO app_keys (uuid, team_id, connected_app_id, name, kind, key_hash, hint, tenant_id, created_by, created_by_role, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, Number(appRow?.id ?? 1), name, scope, hash, hint, tenant ? Number(tenant.id) : null, principal.userId, principal.isAdmin ? 'admin' : 'member', now, now],
  )
  return apiJson({
    id: uuid,
    name,
    scope,
    hint,
    token: plaintext,
    tenant_id: tenant ? String(tenant.uuid) : null,
    created_at: now,
  }, 201)
}

export async function listScopedApiKeys(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun(
    'SELECT uuid, name, kind, hint, created_by_role, last_used_at, revoked_at, created_at FROM app_keys WHERE team_id = ? AND revoked_at IS NULL ORDER BY created_at DESC',
    [principal.teamId],
  )
  return apiJson(rows.map(r => ({
    id: String(r.uuid),
    name: r.name ? String(r.name) : 'Connected app key',
    scope: String(r.kind),
    hint: String(r.hint),
    last_used_at: r.last_used_at ? String(r.last_used_at) : null,
    created_at: String(r.created_at),
  })))
}

export async function revokeScopedApiKey(principal: InfraPrincipal, keyId: string): Promise<Response> {
  const row = (await sqlRun('SELECT id, uuid FROM app_keys WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, keyId, keyId]))[0]
  if (!row) return apiError(404, { error: 'Not found' })
  const now = new Date().toISOString()
  await sqlRun('UPDATE app_keys SET revoked_at = ?, updated_at = ? WHERE id = ?', [now, now, Number(row.id)])
  return apiJson({ id: String(row.uuid), revoked_at: now })
}

export async function getNetworkPolicy(principal: InfraPrincipal): Promise<Response> {
  const row = (await sqlRun('SELECT enabled, allowed_cidrs, allowed_asns FROM team_network_policies WHERE team_id = ? LIMIT 1', [principal.teamId]))[0]
  return apiJson({
    enabled: Boolean(row?.enabled ?? false),
    allowed_cidrs: parseJsonField<string[]>(row?.allowed_cidrs, []),
    allowed_asns: parseJsonField<string[]>(row?.allowed_asns, []),
  })
}

export async function updateNetworkPolicy(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const enabled = Boolean(body.enabled)
  const cidrs = Array.isArray(body.allowed_cidrs) ? body.allowed_cidrs.map(v => String(v).trim()).filter(Boolean) : []
  const asns = Array.isArray(body.allowed_asns) ? body.allowed_asns.map(v => String(v).trim()).filter(Boolean) : []
  const now = new Date().toISOString()
  const existing = (await sqlRun('SELECT id FROM team_network_policies WHERE team_id = ? LIMIT 1', [principal.teamId]))[0]
  if (existing) {
    await sqlRun(
      `UPDATE team_network_policies SET enabled = ?, allowed_cidrs = ${JSON_PARAM}, allowed_asns = ${JSON_PARAM}, updated_at = ? WHERE id = ?`,
      [enabled, JSON.stringify(cidrs), JSON.stringify(asns), now, Number(existing.id)],
    )
  }
  else {
    await sqlRun(
      `INSERT INTO team_network_policies (uuid, team_id, enabled, allowed_cidrs, allowed_asns, created_at, updated_at)
       VALUES (?, ?, ?, ${JSON_PARAM}, ${JSON_PARAM}, ?, ?)`,
      [crypto.randomUUID(), principal.teamId, enabled, JSON.stringify(cidrs), JSON.stringify(asns), now, now],
    )
  }
  return apiJson({ enabled, allowed_cidrs: cidrs, allowed_asns: asns })
}

export function hashRequestFingerprint(payload: unknown): string {
  return createHash('sha256').update(JSON.stringify(payload ?? {})).digest('hex')
}
