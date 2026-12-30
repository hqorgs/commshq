import { randomUUID } from 'node:crypto'
import { sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, parseJsonField } from './auth'
import { findClusterRow } from './clusters'
import { apiError, apiJson } from './errors'
import { computeWarmupDailyCap } from './plans'

/**
 * Network Sending IPs, Dedicated/Shared IP Assignment & Custom Split Weights,
 * Named IP Pools (`X-CommsHQ-Pool` / `X-Capsule-Pool`), 14-day Automated Warmup,
 * and Automatic IP Failover.
 */

function maskSharedAddress(address: string, ownedOrAssigned: boolean): string {
  if (ownedOrAssigned) return address
  const parts = address.split('.')
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.x` : address
}

async function serializeNetworkIp(row: Record<string, unknown>, teamId: number): Promise<Record<string, unknown>> {
  const ipId = Number(row.id)
  const [clusters, pools] = await Promise.all([
    sqlRun(
      `SELECT c.uuid FROM cluster_ip_assignments a JOIN sending_clusters c ON c.id = a.sending_cluster_id
        WHERE a.sending_ip_id = ? AND c.team_id = ? AND c.status != ?`,
      [ipId, teamId, 'deprovisioned'],
    ),
    sqlRun(
      `SELECT p.uuid FROM ip_pool_members m JOIN ip_pools p ON p.id = m.ip_pool_id
        WHERE m.sending_ip_id = ? AND p.team_id = ?`,
      [ipId, teamId],
    ),
  ])
  const owned = Number(row.team_id) === teamId && String(row.kind) === 'dedicated'
  const assigned = clusters.length > 0 || owned
  return {
    id: String(row.uuid),
    address: String(row.kind) === 'shared' ? maskSharedAddress(String(row.address), assigned) : String(row.address),
    status: String(row.status),
    warmup_ends_at: row.warmup_ends_at ? String(row.warmup_ends_at) : null,
    warmup_mode: String(row.warmup_mode ?? 'standard'),
    warmup_daily_cap: row.warmup_daily_cap !== null && row.warmup_daily_cap !== undefined ? Number(row.warmup_daily_cap) : null,
    warmup_hold: row.warmup_hold ? String(row.warmup_hold) : null,
    kind: String(row.kind),
    classification: String(row.classification),
    region: String(row.region ?? 'us'),
    provider: row.provider ? String(row.provider) : null,
    owned,
    sale_price_until: row.sale_price_until ? String(row.sale_price_until) : null,
    available: String(row.status) === 'available' || (String(row.kind) === 'shared' && String(row.status) === 'active'),
    cluster_ids: clusters.map(c => String(c.uuid)),
    ip_pool_ids: pools.map(p => String(p.uuid)),
    feedback_loops: parseJsonField<string[]>(row.feedback_loops, []),
  }
}

export async function listNetworkIps(principal: InfraPrincipal, query: URLSearchParams): Promise<Response> {
  const cls = query.get('classification')?.trim().toLowerCase()
  const rows = await sqlRun(
    `SELECT * FROM sending_ips WHERE (team_id = ? OR status = ? OR kind = ?) ORDER BY kind DESC, id ASC`,
    [principal.teamId, 'available', 'shared'],
  )
  const filtered = cls ? rows.filter(r => String(r.classification) === cls || String(r.kind) === 'dedicated') : rows
  return apiJson(await Promise.all(filtered.map(r => serializeNetworkIp(r, principal.teamId))))
}

export async function acquireOrAssignIp(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const ipRow = (await sqlRun('SELECT * FROM sending_ips WHERE uuid = ? OR CAST(id AS TEXT) = ? LIMIT 1', [String(body.ip_address_id ?? ''), String(body.ip_address_id ?? '')]))[0]
  if (!ipRow) return apiError(404, { error: 'Not found' })
  if (String(ipRow.status) === 'cooling_down') return apiError(422, { error: 'cooling_down', message: 'Dedicated IP is cooling down.' })
  if (ipRow.team_id && Number(ipRow.team_id) !== principal.teamId && String(ipRow.kind) === 'dedicated') {
    return apiError(422, { error: 'already_claimed', message: 'Another team claimed this IP.' })
  }

  const now = new Date()
  const isDedicated = String(ipRow.kind) === 'dedicated'
  if (!isDedicated && !body.cluster_id) {
    return apiError(422, { error: 'cluster_required', field: 'cluster_id', message: 'Shared IPs require a cluster_id.' })
  }

  if (isDedicated && !ipRow.team_id) {
    const mode = String(body.warmup_mode ?? 'standard').toLowerCase()
    if (!['standard', 'slow', 'fast', 'manual'].includes(mode)) {
      return apiError(422, { error: 'warmup_mode', message: 'warmup_mode must be standard, slow, fast, or manual' })
    }
    if (mode === 'manual' && principal.kycStatus === 'pending') {
      return apiError(403, { error: 'kyc_required', message: 'Manual IP warm-up requires production approval.' })
    }
    await sqlRun(
      'UPDATE sending_ips SET team_id = ?, status = ?, warmup_mode = ?, updated_at = ? WHERE id = ?',
      [principal.teamId, 'reserved', mode, now.toISOString(), Number(ipRow.id)],
    )
  }

  if (body.cluster_id) {
    const cluster = await findClusterRow(principal.teamId, String(body.cluster_id))
    if (!cluster) return apiError(404, { error: 'Not found' })
    if (!isDedicated && String(ipRow.classification) !== String(cluster.classification)) {
      return apiError(422, { error: 'class_mismatch', message: 'Shared IP classification must match cluster classification.' })
    }
    const inPool = await sqlRun('SELECT id FROM ip_pool_members WHERE sending_ip_id = ? LIMIT 1', [Number(ipRow.id)])
    if (inPool.length > 0) return apiError(422, { error: 'in_ip_pool', message: 'Remove this IP from its IP pools before assigning to a cluster.' })

    // Start 14-day warmup on first dedicated assignment
    if (isDedicated && String(ipRow.status) === 'reserved') {
      const mode = String(ipRow.warmup_mode ?? 'standard') as 'standard' | 'slow' | 'fast' | 'manual'
      const endsAt = mode === 'manual' ? null : new Date(now.getTime() + 14 * 86_400_000).toISOString()
      const cap = computeWarmupDailyCap(mode, 1)
      await sqlRun(
        'UPDATE sending_ips SET status = ?, warmup_started_at = ?, warmup_ends_at = ?, warmup_daily_cap = ?, updated_at = ? WHERE id = ?',
        [mode === 'manual' ? 'active' : 'warming', now.toISOString(), endsAt, cap, now.toISOString(), Number(ipRow.id)],
      )
    }

    const existingAssigns = await sqlRun('SELECT id, sending_ip_id, weight FROM cluster_ip_assignments WHERE sending_cluster_id = ?', [Number(cluster.id)])
    if (existingAssigns.length > 0 && !existingAssigns.some(a => Number(a.sending_ip_id) === Number(ipRow.id))) {
      // Default 10% new / 90% existing split unless custom percents supplied
      const percents = (body.split === 'custom' && body.percents && typeof body.percents === 'object') ? body.percents as Record<string, number> : null
      if (percents) {
        const sum = Object.values(percents).reduce((s, n) => s + Number(n), 0)
        if (sum !== 100) return apiError(422, { error: 'weights', message: 'Custom split percents must sum to 100' })
      }
      const newWeight = percents ? Number(percents.new ?? 10) : 10
      const shareExisting = Math.max(1, Math.floor((100 - newWeight) / existingAssigns.length))
      for (const a of existingAssigns) {
        await sqlRun('UPDATE cluster_ip_assignments SET weight = ?, updated_at = ? WHERE id = ?', [shareExisting, now.toISOString(), Number(a.id)])
      }
      await sqlRun(
        'INSERT INTO cluster_ip_assignments (uuid, sending_cluster_id, sending_ip_id, weight, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [randomUUID(), Number(cluster.id), Number(ipRow.id), newWeight, now.toISOString(), now.toISOString()],
      )
    }
    else if (existingAssigns.length === 0) {
      await sqlRun(
        'INSERT INTO cluster_ip_assignments (uuid, sending_cluster_id, sending_ip_id, weight, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [randomUUID(), Number(cluster.id), Number(ipRow.id), 100, now.toISOString(), now.toISOString()],
      )
    }
  }

  const updated = (await sqlRun('SELECT * FROM sending_ips WHERE id = ? LIMIT 1', [Number(ipRow.id)]))[0]!
  return apiJson(await serializeNetworkIp(updated, principal.teamId))
}

export async function unassignIpFromCluster(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const cluster = await findClusterRow(principal.teamId, String(body.cluster_id ?? ''))
  const ipRow = (await sqlRun('SELECT * FROM sending_ips WHERE uuid = ? OR CAST(id AS TEXT) = ? LIMIT 1', [String(body.ip_address_id ?? ''), String(body.ip_address_id ?? '')]))[0]
  if (!cluster || !ipRow) return apiError(404, { error: 'Not found' })
  const all = await sqlRun('SELECT id FROM cluster_ip_assignments WHERE sending_cluster_id = ?', [Number(cluster.id)])
  if (all.length <= 1) return apiError(422, { error: 'last_ip', message: 'A cluster requires at least one sending IP.' })
  await sqlRun('DELETE FROM cluster_ip_assignments WHERE sending_cluster_id = ? AND sending_ip_id = ?', [Number(cluster.id), Number(ipRow.id)])
  return apiJson(await serializeNetworkIp(ipRow, principal.teamId))
}

export async function updateIpWarmup(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const ipRow = (await sqlRun('SELECT * FROM sending_ips WHERE team_id = ? AND kind = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, 'dedicated', String(body.ip_address_id ?? ''), String(body.ip_address_id ?? '')]))[0]
  if (!ipRow) return apiError(404, { error: 'Not found' })
  const mode = String(body.warmup_mode ?? '').toLowerCase()
  if (!['standard', 'slow', 'fast', 'manual'].includes(mode)) return apiError(422, { error: 'warmup_mode', message: 'warmup_mode must be standard, slow, fast, or manual' })
  if (mode === 'manual' && principal.kycStatus === 'pending') return apiError(403, { error: 'kyc_required', message: 'Manual warm-up requires production approval.' })
  const now = new Date()
  const cap = computeWarmupDailyCap(mode as 'standard' | 'slow' | 'fast' | 'manual', 1)
  await sqlRun(
    'UPDATE sending_ips SET warmup_mode = ?, warmup_daily_cap = ?, status = ?, updated_at = ? WHERE id = ?',
    [mode, cap, mode === 'manual' ? 'active' : String(ipRow.status), now.toISOString(), Number(ipRow.id)],
  )
  const updated = (await sqlRun('SELECT * FROM sending_ips WHERE id = ? LIMIT 1', [Number(ipRow.id)]))[0]!
  return apiJson(await serializeNetworkIp(updated, principal.teamId))
}

export async function releaseDedicatedIp(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const ipRow = (await sqlRun('SELECT * FROM sending_ips WHERE team_id = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, String(body.ip_address_id ?? ''), String(body.ip_address_id ?? '')]))[0]
  if (!ipRow) return apiError(404, { error: 'Not found' })
  if (String(ipRow.kind) !== 'dedicated') return apiError(422, { error: 'not_dedicated', message: 'Only dedicated IPs can be released.' })
  await sqlRun('DELETE FROM cluster_ip_assignments WHERE sending_ip_id = ?', [Number(ipRow.id)])
  await sqlRun('DELETE FROM ip_pool_members WHERE sending_ip_id = ?', [Number(ipRow.id)])
  await sqlRun('UPDATE sending_ips SET team_id = NULL, status = ?, updated_at = ? WHERE id = ?', ['cooling_down', new Date().toISOString(), Number(ipRow.id)])
  return apiJson({ released: true, id: String(ipRow.uuid) })
}

// ============================================================================
// Named IP Pools (`X-CommsHQ-Pool` / `X-Capsule-Pool`)
// ============================================================================

async function serializeIpPool(row: Record<string, unknown>): Promise<Record<string, unknown>> {
  const poolId = Number(row.id)
  const [members, clusters] = await Promise.all([
    sqlRun(
      `SELECT i.uuid, i.address, i.status, i.warmup_ends_at, i.warmup_mode, i.warmup_daily_cap, i.warmup_hold, m.weight
         FROM ip_pool_members m JOIN sending_ips i ON i.id = m.sending_ip_id
        WHERE m.ip_pool_id = ? ORDER BY m.weight DESC`,
      [poolId],
    ),
    sqlRun(
      `SELECT c.uuid FROM cluster_ip_pools cp JOIN sending_clusters c ON c.id = cp.sending_cluster_id
        WHERE cp.ip_pool_id = ? AND c.status != ?`,
      [poolId, 'deprovisioned'],
    ),
  ])
  return {
    id: String(row.uuid),
    name: String(row.name),
    classification: String(row.classification),
    warmup_overflow: Boolean(row.warmup_overflow),
    ips: members.map(m => ({
      id: String(m.uuid),
      address: String(m.address),
      status: String(m.status),
      warmup_ends_at: m.warmup_ends_at ? String(m.warmup_ends_at) : null,
      warmup_mode: String(m.warmup_mode ?? 'standard'),
      warmup_daily_cap: m.warmup_daily_cap !== null && m.warmup_daily_cap !== undefined ? Number(m.warmup_daily_cap) : null,
      warmup_hold: m.warmup_hold ? String(m.warmup_hold) : null,
      weight: Number(m.weight),
    })),
    cluster_ids: clusters.map(c => String(c.uuid)),
    created_at: String(row.created_at),
  }
}

async function findIpPoolRow(teamId: number, id: string): Promise<Record<string, unknown> | null> {
  return (await sqlRun('SELECT * FROM ip_pools WHERE team_id = ? AND (uuid = ? OR name = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [teamId, id.trim(), id.trim().toLowerCase(), id.trim()]))[0] ?? null
}

export async function listIpPools(principal: InfraPrincipal, classification?: string | null): Promise<Response> {
  const rows = classification
    ? await sqlRun('SELECT * FROM ip_pools WHERE team_id = ? AND classification = ? ORDER BY name ASC', [principal.teamId, classification.toLowerCase()])
    : await sqlRun('SELECT * FROM ip_pools WHERE team_id = ? ORDER BY name ASC', [principal.teamId])
  return apiJson(await Promise.all(rows.map(serializeIpPool)))
}

export async function createIpPool(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const name = String(body.name ?? '').trim().toLowerCase()
  const classification = String(body.classification ?? '').toLowerCase()
  if (!/^[a-z0-9][a-z0-9_-]{0,62}$/.test(name) || name === 'default') {
    return apiError(422, { error: 'invalid', errors: ['Pool name must be 1-63 chars of a-z, 0-9, _, - starting with a letter/digit, and cannot be "default"'] })
  }
  if (classification !== 'transactional' && classification !== 'bulk') {
    return apiError(422, { error: 'invalid', errors: ['classification must be transactional or bulk'] })
  }
  const taken = await sqlRun('SELECT id FROM ip_pools WHERE team_id = ? AND name = ? LIMIT 1', [principal.teamId, name])
  if (taken.length > 0) return apiError(422, { error: 'name_taken', errors: [`IP pool "${name}" already exists`] })

  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  const warmupOverflow = body.warmup_overflow !== false
  await sqlRun(
    'INSERT INTO ip_pools (uuid, team_id, name, classification, warmup_overflow, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [uuid, principal.teamId, name, classification, warmupOverflow, now, now],
  )
  const created = (await sqlRun('SELECT * FROM ip_pools WHERE uuid = ? LIMIT 1', [uuid]))[0]!
  return apiJson(await serializeIpPool(created), 201)
}

export async function showIpPool(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findIpPoolRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  return apiJson(await serializeIpPool(row))
}

export async function updateIpPool(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findIpPoolRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const nextName = body.name !== undefined ? String(body.name).trim().toLowerCase() : String(row.name)
  if (nextName !== String(row.name)) {
    if (!/^[a-z0-9][a-z0-9_-]{0,62}$/.test(nextName) || nextName === 'default') {
      return apiError(422, { error: 'invalid', errors: ['Invalid pool name'] })
    }
    const taken = await sqlRun('SELECT id FROM ip_pools WHERE team_id = ? AND name = ? AND id != ? LIMIT 1', [principal.teamId, nextName, Number(row.id)])
    if (taken.length > 0) return apiError(422, { error: 'name_taken', errors: ['Pool name already taken'] })
  }
  const warmupOverflow = typeof body.warmup_overflow === 'boolean' ? body.warmup_overflow : Boolean(row.warmup_overflow)
  await sqlRun('UPDATE ip_pools SET name = ?, warmup_overflow = ?, updated_at = ? WHERE id = ?', [nextName, warmupOverflow, new Date().toISOString(), Number(row.id)])
  const updated = (await sqlRun('SELECT * FROM ip_pools WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeIpPool(updated))
}

export async function deleteIpPool(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findIpPoolRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const attached = await sqlRun(
    'SELECT cp.id FROM cluster_ip_pools cp JOIN sending_clusters c ON c.id = cp.sending_cluster_id WHERE cp.ip_pool_id = ? AND c.status != ? LIMIT 1',
    [Number(row.id), 'deprovisioned'],
  )
  if (attached.length > 0) return apiError(422, { error: 'pool_attached', message: 'Detach the pool from all live clusters before deleting.' })
  const snap = await serializeIpPool(row)
  await sqlRun('DELETE FROM ip_pool_members WHERE ip_pool_id = ?', [Number(row.id)])
  await sqlRun('DELETE FROM ip_pools WHERE id = ?', [Number(row.id)])
  return apiJson(snap)
}

export async function mutateIpPoolMember(principal: InfraPrincipal, id: string, action: 'add' | 'remove', body: Record<string, unknown>): Promise<Response> {
  const pool = await findIpPoolRow(principal.teamId, id)
  if (!pool) return apiError(404, { error: 'Not found' })
  const ipRow = (await sqlRun('SELECT * FROM sending_ips WHERE team_id = ? AND kind = ? AND (uuid = ? OR CAST(id AS TEXT) = ?) LIMIT 1', [principal.teamId, 'dedicated', String(body.ip_address_id ?? ''), String(body.ip_address_id ?? '')]))[0]
  if (!ipRow) return apiError(404, { error: 'Not found' })

  const poolId = Number(pool.id)
  const ipId = Number(ipRow.id)
  const now = new Date()

  if (action === 'add') {
    if (String(ipRow.status) === 'quarantined' || String(ipRow.status) === 'cooling_down') {
      return apiError(422, { error: 'ip_unusable', message: 'IP is quarantined or released.' })
    }
    const inDefault = await sqlRun('SELECT id FROM cluster_ip_assignments WHERE sending_ip_id = ? LIMIT 1', [ipId])
    if (inDefault.length > 0) return apiError(422, { error: 'in_default_pool', message: 'Unassign this IP from its cluster default pool first.' })
    const weight = body.weight !== undefined ? Number(body.weight) : 100
    if (!Number.isInteger(weight) || weight < 1 || weight > 100) return apiError(422, { error: 'weight', message: 'weight must be an integer 1..100' })

    if (String(ipRow.status) === 'reserved') {
      const mode = String(ipRow.warmup_mode ?? 'standard') as 'standard' | 'slow' | 'fast' | 'manual'
      await sqlRun(
        'UPDATE sending_ips SET status = ?, warmup_started_at = ?, warmup_ends_at = ?, warmup_daily_cap = ?, updated_at = ? WHERE id = ?',
        ['warming', now.toISOString(), new Date(now.getTime() + 14 * 86_400_000).toISOString(), computeWarmupDailyCap(mode, 1), now.toISOString(), ipId],
      )
    }

    const exists = (await sqlRun('SELECT id FROM ip_pool_members WHERE ip_pool_id = ? AND sending_ip_id = ? LIMIT 1', [poolId, ipId]))[0]
    if (exists) {
      await sqlRun('UPDATE ip_pool_members SET weight = ?, updated_at = ? WHERE id = ?', [weight, now.toISOString(), Number(exists.id)])
    }
    else {
      await sqlRun('INSERT INTO ip_pool_members (uuid, ip_pool_id, sending_ip_id, weight, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)', [randomUUID(), poolId, ipId, weight, now.toISOString(), now.toISOString()])
    }
  }
  else {
    const members = await sqlRun('SELECT id, sending_ip_id FROM ip_pool_members WHERE ip_pool_id = ?', [poolId])
    if (!members.some(m => Number(m.sending_ip_id) === ipId)) return apiError(404, { error: 'Not found' })
    const attached = await sqlRun('SELECT id FROM cluster_ip_pools WHERE ip_pool_id = ? LIMIT 1', [poolId])
    if (attached.length > 0 && members.length <= 1) return apiError(422, { error: 'last_ip', message: 'Detach the pool before removing its last live IP.' })
    await sqlRun('DELETE FROM ip_pool_members WHERE ip_pool_id = ? AND sending_ip_id = ?', [poolId, ipId])
  }

  return apiJson(await serializeIpPool(pool))
}

export async function attachOrDetachIpPool(principal: InfraPrincipal, id: string, action: 'attach' | 'detach', body: Record<string, unknown>): Promise<Response> {
  const pool = await findIpPoolRow(principal.teamId, id)
  const cluster = await findClusterRow(principal.teamId, String(body.cluster_id ?? ''))
  if (!pool || !cluster || String(cluster.status) === 'deprovisioned') return apiError(404, { error: 'Not found' })

  if (action === 'attach') {
    if (String(pool.classification) !== String(cluster.classification)) return apiError(422, { error: 'class_mismatch', message: 'Pool and cluster classifications must match.' })
    if (String(cluster.ip_assignment) === 'dedicated') return apiError(422, { error: 'dedicated_cluster', message: 'IP pools attach only to shared clusters.' })
    const liveIps = await sqlRun(
      'SELECT i.id FROM ip_pool_members m JOIN sending_ips i ON i.id = m.sending_ip_id WHERE m.ip_pool_id = ? AND i.status IN (?, ?)',
      [Number(pool.id), 'active', 'warming'],
    )
    if (liveIps.length === 0) return apiError(422, { error: 'empty_pool', message: 'Add at least one live IP to the pool before attaching.' })
    const exists = await sqlRun('SELECT id FROM cluster_ip_pools WHERE sending_cluster_id = ? AND ip_pool_id = ? LIMIT 1', [Number(cluster.id), Number(pool.id)])
    if (exists.length === 0) {
      const now = new Date().toISOString()
      await sqlRun('INSERT INTO cluster_ip_pools (uuid, sending_cluster_id, ip_pool_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', [randomUUID(), Number(cluster.id), Number(pool.id), now, now])
    }
  }
  else {
    await sqlRun('DELETE FROM cluster_ip_pools WHERE sending_cluster_id = ? AND ip_pool_id = ?', [Number(cluster.id), Number(pool.id)])
  }

  return apiJson(await serializeIpPool(pool))
}
