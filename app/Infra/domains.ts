import { resolveCname } from 'node:dns/promises'
import process from 'node:process'
import { config } from '@stacksjs/config'
import { generateDkimKeyPair } from '@stacksjs/email'
import { seal } from '../Hq/sealed'
import { lookupTxt } from '../Hq/service'
import { dkimAnswerMatches } from '../Hq/sendingDomain'
import { normalizeDomain } from '../Support/senderDomains'
import { JSON_PARAM, sqlRun } from '../Support/sqlRun'
import { type InfraPrincipal, parseJsonField } from './auth'
import { resolveTenantRow } from './clusters'
import { apiError, apiJson, validationErrors } from './errors'
import { generateEd25519DkimKeyPair, gradeEmailDomain, importDkimPrivateKey } from './primitives'

/**
 * Full Sending Domain lifecycle: CNAME-delegated DKIM, BYO DKIM PEM import,
 * dual RSA + Ed25519 key support, custom `rp.<domain>` Return-Path CNAME,
 * DMARC verification, primary domain cross-signing, key refresh, suspend/resume/
 * flush_queue, move between tenants, built-in Deliverability Lab (`can_i_send_this`),
 * and live DMARC RUA aggregate reports.
 */

function appKey(): string {
  return String(config.app?.key || process.env.APP_KEY || 'commshq-dev-key')
}

async function serializeDomain(row: Record<string, unknown>): Promise<Record<string, unknown>> {
  const domainId = Number(row.id)
  const [tenantRow, keyRow, queuedRow] = await Promise.all([
    row.tenant_id ? sqlRun('SELECT uuid, slug FROM tenants WHERE id = ? LIMIT 1', [Number(row.tenant_id)]) : Promise.resolve([]),
    sqlRun('SELECT selector, algorithm, public_key, dkim_verified_at FROM sender_domain_keys WHERE sender_domain_id = ? LIMIT 1', [domainId]),
    sqlRun('SELECT COUNT(*) AS cnt FROM bulk_send_items bi JOIN bulk_sends b ON b.id = bi.bulk_send_id WHERE b.team_id = ? AND bi.status = ?', [Number(row.team_id), 'queued']),
  ])
  const domain = String(row.domain)
  const selector = String(keyRow[0]?.selector || row.selector || 'chq1')
  const dnsRecords = parseJsonField<Array<{ purpose?: string, value?: string, content?: string }>>(row.dns_records, [])
  const dkimRec = dnsRecords.find(r => r.purpose === 'dkim')
  const dkimTxt = dkimRec?.value ?? dkimRec?.content ?? ''
  const dkimManual = Boolean(row.dkim_manual)
  const dkimStatus = String(row.dkim_status ?? (row.status === 'verified' ? 'verified' : 'pending'))
  const rpStatus = String(row.return_path_status ?? 'pending')
  const sendingAllowed = dkimStatus === 'verified'
    && (dkimManual || rpStatus === 'verified')
    && !row.suspended_at
    && !Boolean(row.operator_held)

  return {
    id: String(row.uuid),
    name: domain,
    tenant_id: tenantRow[0]?.uuid ? String(tenantRow[0].uuid) : null,
    tenant: tenantRow[0]?.slug ? String(tenantRow[0].slug) : 'default',
    dkim_status: dkimStatus,
    return_path_status: rpStatus,
    dmarc_status: String(row.dmarc_status ?? 'pending'),
    sending_allowed: sendingAllowed,
    dkim_selector: selector,
    dkim_algorithm: String(keyRow[0]?.algorithm || 'rsa-sha256'),
    dkim_manual: dkimManual,
    dkim_txt: dkimTxt,
    dkim_cname_host: `${selector}._domainkey.${domain}`,
    dkim_cname_target: row.dkim_cname_target ? String(row.dkim_cname_target) : `${String(row.uuid).slice(0, 12)}.dkim.commshq.org`,
    dmarc_host: `_dmarc.${domain}`,
    dmarc_record: `v=DMARC1; p=none; rua=mailto:dmarc+${domain}@inbound.commshq.org`,
    return_path_host: row.return_path_host ? String(row.return_path_host) : `rp.${domain}`,
    return_path_target: row.return_path_target ? String(row.return_path_target) : 'rp.commshq.org',
    last_verification_error: row.last_verification_error ? String(row.last_verification_error) : null,
    suspended: Boolean(row.suspended_at),
    suspended_reason: row.suspended_reason ? String(row.suspended_reason) : null,
    operator_held: Boolean(row.operator_held),
    primary: Boolean(row.is_primary),
    queued_messages: Number(queuedRow[0]?.cnt ?? 0),
    queue_flushed_at: row.queue_flushed_at ? String(row.queue_flushed_at) : null,
  }
}

export async function findDomainRow(teamId: number, id: string): Promise<Record<string, unknown> | null> {
  return (await sqlRun(
    'SELECT * FROM sender_domains WHERE team_id = ? AND (uuid = ? OR domain = ? OR CAST(id AS TEXT) = ?) LIMIT 1',
    [teamId, id.trim(), id.trim().toLowerCase(), id.trim()],
  ))[0] ?? null
}

export async function listSendingDomains(principal: InfraPrincipal): Promise<Response> {
  const rows = await sqlRun('SELECT * FROM sender_domains WHERE team_id = ? ORDER BY domain ASC', [principal.teamId])
  return apiJson(await Promise.all(rows.map(serializeDomain)))
}

export async function createSendingDomain(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const input = (body.sending_domain && typeof body.sending_domain === 'object' ? body.sending_domain : body) as Record<string, unknown>
  const domain = normalizeDomain(input.name ?? input.domain)
  if (!domain) return validationErrors(['name must be a valid hostname such as mail.example.com'])

  const existing = await sqlRun('SELECT id FROM sender_domains WHERE team_id = ? AND domain = ? LIMIT 1', [principal.teamId, domain])
  if (existing.length > 0) return apiError(422, { error: 'invalid', field: 'name', message: `Domain ${domain} already exists on this team` })

  const tenant = await resolveTenantRow(principal.teamId, input.tenant_id ? String(input.tenant_id) : 'default')
  if (!tenant) return apiError(422, { error: 'invalid', field: 'tenant_id', message: 'Unknown tenant' })

  const dkimManual = Boolean(input.dkim_manual)
  const useEd25519 = String(input.dkim_algorithm ?? '').toLowerCase() === 'ed25519-sha256'
  let keyPair: { privateKey: string, publicKey: string, record: string, algorithm: 'rsa-sha256' | 'ed25519-sha256' }

  if (dkimManual && typeof input.dkim_private_key === 'string' && input.dkim_private_key.trim()) {
    try {
      keyPair = importDkimPrivateKey(input.dkim_private_key)
    }
    catch (err) {
      return apiError(422, { error: 'invalid', field: 'dkim_private_key', message: err instanceof Error ? err.message : 'Invalid DKIM PEM private key' })
    }
  }
  else if (useEd25519) {
    keyPair = generateEd25519DkimKeyPair()
  }
  else {
    const rsa = generateDkimKeyPair()
    keyPair = { ...rsa, algorithm: 'rsa-sha256' }
  }

  // Pick unique selector (`chq1`, `chq2`, ...) if another team already uses `chq1` for this host
  const usedSelectors = new Set(
    (await sqlRun('SELECT selector FROM sender_domains WHERE domain = ?', [domain])).map(r => String(r.selector)),
  )
  let selector = typeof input.dkim_selector === 'string' && /^[a-z0-9._-]{1,63}$/i.test(input.dkim_selector.trim())
    ? input.dkim_selector.trim().toLowerCase()
    : 'chq1'
  if (!input.dkim_selector) {
    let n = 1
    while (usedSelectors.has(`chq${n}`)) n++
    selector = `chq${n}`
  }

  const teamHasPrimary = (await sqlRun('SELECT id FROM sender_domains WHERE team_id = ? AND is_primary = ? LIMIT 1', [principal.teamId, true])).length > 0
  const uuid = crypto.randomUUID()
  const now = new Date().toISOString()
  const cnameTarget = `${uuid.slice(0, 12)}.dkim.commshq.org`
  const rpHost = `rp.${domain}`
  const rpTarget = 'rp.commshq.org'
  const dnsRecords = [
    { type: dkimManual ? 'TXT' : 'CNAME', host: `${selector}._domainkey.${domain}`, value: dkimManual ? keyPair.record : cnameTarget, purpose: 'dkim', txt: keyPair.record },
    { type: 'CNAME', host: rpHost, value: rpTarget, purpose: 'return_path' },
    { type: 'TXT', host: `_dmarc.${domain}`, value: `v=DMARC1; p=none; rua=mailto:dmarc+${domain}@inbound.commshq.org`, purpose: 'dmarc' },
  ]

  await sqlRun(
    `INSERT INTO sender_domains (uuid, team_id, tenant_id, domain, status, selector, dns_records, dkim_status, return_path_status, dmarc_status, dkim_manual, dkim_cname_target, return_path_host, return_path_target, operator_held, is_primary, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuid, principal.teamId, Number(tenant.id), domain, 'pending', selector, JSON.stringify(dnsRecords), 'pending', 'pending', 'pending', dkimManual, cnameTarget, rpHost, rpTarget, false, !teamHasPrimary, now, now],
  )
  const created = (await sqlRun('SELECT * FROM sender_domains WHERE uuid = ? LIMIT 1', [uuid]))[0]!
  await sqlRun(
    `INSERT INTO sender_domain_keys (uuid, team_id, sender_domain_id, selector, algorithm, public_key, private_key_sealed, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), principal.teamId, Number(created.id), selector, keyPair.algorithm, keyPair.publicKey, seal(keyPair.privateKey, appKey()), now, now],
  )

  return apiJson(await serializeDomain(created), 201)
}

export async function showSendingDomain(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  return apiJson(await serializeDomain(row))
}

export async function updateSendingDomainDkim(principal: InfraPrincipal, id: string, body: Record<string, unknown>): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const input = (body.sending_domain && typeof body.sending_domain === 'object' ? body.sending_domain : body) as Record<string, unknown>
  if (typeof input.dkim_private_key !== 'string' || !input.dkim_private_key.trim()) {
    return apiError(422, { error: 'invalid', field: 'dkim_private_key', message: 'dkim_private_key PEM is required' })
  }
  let imported
  try {
    imported = importDkimPrivateKey(input.dkim_private_key)
  }
  catch (err) {
    return apiError(422, { error: 'invalid', field: 'dkim_private_key', message: err instanceof Error ? err.message : 'Invalid PEM' })
  }
  const selector = typeof input.dkim_selector === 'string' && input.dkim_selector.trim() ? input.dkim_selector.trim().toLowerCase() : String(row.selector)
  const domain = String(row.domain)
  const now = new Date().toISOString()
  const dnsRecords = [
    { type: 'TXT', host: `${selector}._domainkey.${domain}`, value: imported.record, purpose: 'dkim' },
    { type: 'CNAME', host: String(row.return_path_host || `rp.${domain}`), value: String(row.return_path_target || 'rp.commshq.org'), purpose: 'return_path' },
    { type: 'TXT', host: `_dmarc.${domain}`, value: `v=DMARC1; p=none; rua=mailto:dmarc+${domain}@inbound.commshq.org`, purpose: 'dmarc' },
  ]
  await sqlRun(
    `UPDATE sender_domains SET selector = ?, dkim_manual = ?, dkim_status = ?, status = ?, dns_records = ${JSON_PARAM}, updated_at = ? WHERE id = ?`,
    [selector, true, 'pending', 'pending', JSON.stringify(dnsRecords), now, Number(row.id)],
  )
  await sqlRun(
    'UPDATE sender_domain_keys SET selector = ?, algorithm = ?, public_key = ?, private_key_sealed = ?, dkim_verified_at = NULL, updated_at = ? WHERE sender_domain_id = ?',
    [selector, imported.algorithm, imported.publicKey, seal(imported.privateKey, appKey()), now, Number(row.id)],
  )
  const updated = (await sqlRun('SELECT * FROM sender_domains WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeDomain(updated))
}

export async function refreshSendingDomainKeys(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const fresh = generateDkimKeyPair()
  const domain = String(row.domain)
  const selector = String(row.selector || 'chq1')
  const now = new Date().toISOString()
  const dkimManual = Boolean(row.dkim_manual)
  const cnameTarget = String(row.dkim_cname_target || `${String(row.uuid).slice(0, 12)}.dkim.commshq.org`)
  const dnsRecords = [
    { type: dkimManual ? 'TXT' : 'CNAME', host: `${selector}._domainkey.${domain}`, value: dkimManual ? fresh.record : cnameTarget, purpose: 'dkim', txt: fresh.record },
    { type: 'CNAME', host: String(row.return_path_host || `rp.${domain}`), value: String(row.return_path_target || 'rp.commshq.org'), purpose: 'return_path' },
    { type: 'TXT', host: `_dmarc.${domain}`, value: `v=DMARC1; p=none; rua=mailto:dmarc+${domain}@inbound.commshq.org`, purpose: 'dmarc' },
  ]
  await sqlRun(
    `UPDATE sender_domains SET dkim_status = ?, status = ?, dns_records = ${JSON_PARAM}, updated_at = ? WHERE id = ?`,
    ['pending', 'pending', JSON.stringify(dnsRecords), now, Number(row.id)],
  )
  await sqlRun(
    'UPDATE sender_domain_keys SET algorithm = ?, public_key = ?, private_key_sealed = ?, dkim_verified_at = NULL, updated_at = ? WHERE sender_domain_id = ?',
    ['rsa-sha256', fresh.publicKey, seal(fresh.privateKey, appKey()), now, Number(row.id)],
  )
  const updated = (await sqlRun('SELECT * FROM sender_domains WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeDomain(updated))
}

export async function verifySendingDomainInfra(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const domain = String(row.domain)
  const selector = String(row.selector || 'chq1')
  const dkimHost = `${selector}._domainkey.${domain}`
  const rpHost = String(row.return_path_host || `rp.${domain}`)
  const rpTarget = String(row.return_path_target || 'rp.commshq.org').toLowerCase()
  const cnameTarget = String(row.dkim_cname_target || '').toLowerCase()
  const dnsRecords = parseJsonField<Array<{ purpose?: string, value?: string, txt?: string }>>(row.dns_records, [])
  const expectedTxt = dnsRecords.find(r => r.purpose === 'dkim')?.txt ?? dnsRecords.find(r => r.purpose === 'dkim')?.value ?? ''

  const [dkimTxtAns, dkimCnames, rpCnames, dmarcAns] = await Promise.all([
    lookupTxt(dkimHost),
    resolveCname(dkimHost).catch(() => [] as string[]),
    resolveCname(rpHost).catch(() => [] as string[]),
    lookupTxt(`_dmarc.${domain}`),
  ])

  const dkimOk = Boolean(row.dkim_manual)
    ? dkimAnswerMatches(dkimTxtAns.answer, expectedTxt)
    : dkimCnames.some(c => c.toLowerCase().replace(/\.$/, '') === cnameTarget) || dkimAnswerMatches(dkimTxtAns.answer, expectedTxt)
  const rpOk = rpCnames.some(c => c.toLowerCase().replace(/\.$/, '') === rpTarget)
  const dmarcOk = dmarcAns.answer.some(parts => parts.join('').toLowerCase().startsWith('v=dmarc1'))

  const now = new Date().toISOString()
  const overallVerified = dkimOk && (Boolean(row.dkim_manual) || rpOk)
  const errMsg = !dkimOk ? `DKIM record not found at ${dkimHost}` : (!Boolean(row.dkim_manual) && !rpOk ? `Return-path CNAME not found at ${rpHost}` : null)

  await sqlRun(
    `UPDATE sender_domains SET dkim_status = ?, return_path_status = ?, dmarc_status = ?, status = ?, verified_at = COALESCE(?, verified_at), last_checked_at = ?, last_verification_error = ?, updated_at = ? WHERE id = ?`,
    [dkimOk ? 'verified' : 'pending', rpOk ? 'verified' : 'pending', dmarcOk ? 'verified' : 'pending', overallVerified ? 'verified' : 'pending', overallVerified ? now : null, now, errMsg, now, Number(row.id)],
  )
  if (dkimOk) {
    await sqlRun('UPDATE sender_domain_keys SET dkim_verified_at = ?, updated_at = ? WHERE sender_domain_id = ?', [now, now, Number(row.id)])
  }
  const updated = (await sqlRun('SELECT * FROM sender_domains WHERE id = ? LIMIT 1', [Number(row.id)]))[0]!
  return apiJson(await serializeDomain(updated))
}

export async function mutateSendingDomainState(
  principal: InfraPrincipal,
  id: string,
  action: 'suspend' | 'resume' | 'flush_queue' | 'make_primary' | 'delete' | 'move',
  body: Record<string, unknown> = {},
): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const domainId = Number(row.id)
  const now = new Date().toISOString()

  if (action === 'delete') {
    await sqlRun('DELETE FROM sender_domain_keys WHERE sender_domain_id = ?', [domainId])
    await sqlRun('DELETE FROM sender_domains WHERE id = ?', [domainId])
    return apiJson({ deleted: true, id: String(row.uuid) })
  }
  if (action === 'suspend') {
    await sqlRun('UPDATE sender_domains SET suspended_at = ?, suspended_reason = ?, updated_at = ? WHERE id = ?', [now, String(body.reason || 'Suspended by team admin'), now, domainId])
  }
  else if (action === 'resume') {
    if (Boolean(row.operator_held)) return apiError(403, { error: 'operator_hold', message: 'Domain is held by CommsHQ abuse review.' })
    await sqlRun('UPDATE sender_domains SET suspended_at = NULL, suspended_reason = NULL, updated_at = ? WHERE id = ?', [now, domainId])
  }
  else if (action === 'flush_queue') {
    await sqlRun('UPDATE sender_domains SET queue_flushed_at = ?, updated_at = ? WHERE id = ?', [now, now, domainId])
  }
  else if (action === 'make_primary') {
    await sqlRun('UPDATE sender_domains SET is_primary = ?, updated_at = ? WHERE team_id = ?', [false, now, principal.teamId])
    await sqlRun('UPDATE sender_domains SET is_primary = ?, updated_at = ? WHERE id = ?', [true, now, domainId])
  }
  else if (action === 'move') {
    const target = await resolveTenantRow(principal.teamId, String(body.tenant_id ?? ''))
    if (!target) return apiError(422, { error: 'invalid', field: 'tenant_id', message: 'Unknown target tenant' })
    await sqlRun('UPDATE sender_domains SET tenant_id = ?, updated_at = ? WHERE id = ?', [Number(target.id), now, domainId])
  }

  const updated = (await sqlRun('SELECT * FROM sender_domains WHERE id = ? LIMIT 1', [domainId]))[0]!
  return apiJson(await serializeDomain(updated))
}

export async function runDeliverabilityTest(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const report = await gradeEmailDomain(String(row.domain), { selector: String(row.selector || 'chq1'), checkDnsbl: true })
  const now = new Date().toISOString()
  const uuid = crypto.randomUUID()
  await sqlRun(
    `INSERT INTO domain_deliverability_tests (uuid, team_id, sender_domain_id, status, score, grade, report, completed_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?)`,
    [uuid, principal.teamId, Number(row.id), 'ready', report.score, report.grade, JSON.stringify(report), now, now, now],
  )
  return apiJson({ id: uuid, status: 'ready', report }, 201)
}

export async function latestDeliverabilityTest(principal: InfraPrincipal, id: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, id)
  if (!row) return apiError(404, { error: 'Not found' })
  const latest = (await sqlRun(
    'SELECT uuid, status, report, completed_at FROM domain_deliverability_tests WHERE sender_domain_id = ? ORDER BY created_at DESC LIMIT 1',
    [Number(row.id)],
  ))[0]
  if (!latest) return apiJson({ status: 'not_started', report: null })
  return apiJson({ id: String(latest.uuid), status: String(latest.status), report: parseJsonField(latest.report, null), completed_at: latest.completed_at })
}

export async function getDkimSigningSetting(principal: InfraPrincipal): Promise<Response> {
  const [team, primary] = await Promise.all([
    sqlRun('SELECT primary_dkim_cross_sign FROM teams WHERE id = ? LIMIT 1', [principal.teamId]),
    sqlRun('SELECT domain FROM sender_domains WHERE team_id = ? AND is_primary = ? LIMIT 1', [principal.teamId, true]),
  ])
  return apiJson({
    sign_with_primary_domain: Boolean(team[0]?.primary_dkim_cross_sign ?? true),
    primary_domain: primary[0]?.domain ? String(primary[0].domain) : null,
  })
}

export async function updateDkimSigningSetting(principal: InfraPrincipal, body: Record<string, unknown>): Promise<Response> {
  const val = Boolean(body.sign_with_primary_domain)
  await sqlRun('UPDATE teams SET primary_dkim_cross_sign = ?, updated_at = ? WHERE id = ?', [val, new Date().toISOString(), principal.teamId])
  return getDkimSigningSetting(principal)
}

export async function listDmarcReports(principal: InfraPrincipal, domainId: string): Promise<Response> {
  const row = await findDomainRow(principal.teamId, domainId)
  if (!row) return apiError(404, { error: 'Not found' })
  const rows = await sqlRun(
    'SELECT uuid, org_name, report_id, date_begin, date_end, total_count, pass_dkim_count, pass_spf_count, aligned_count, records FROM dmarc_reports WHERE sender_domain_id = ? ORDER BY date_end DESC LIMIT 50',
    [Number(row.id)],
  )
  return apiJson(rows.map(r => ({
    id: String(r.uuid),
    org_name: String(r.org_name),
    report_id: String(r.report_id),
    date_begin: String(r.date_begin),
    date_end: String(r.date_end),
    total_count: Number(r.total_count),
    pass_dkim_count: Number(r.pass_dkim_count),
    pass_spf_count: Number(r.pass_spf_count),
    aligned_count: Number(r.aligned_count),
    records: parseJsonField(r.records, []),
  })))
}
