import type { ReadPrincipal } from '@stacksjs/hq/service'
import { IS_POSTGRES, sqlRun } from '../Support/sqlRun'
import { bearerKey } from './keys'
import { commshqAdapter } from './service'

export interface CommsSummaryDomain {
  domain: string
  status: string
  verifiedAt: string | null
  lastCheckedAt: string | null
}

export interface CommsSummarySend {
  id: string
  from: string
  subject: string
  status: string
  recipientCount: number
  authenticated: boolean
  createdAt: string | null
}

export interface CommsSummaryDay {
  date: string
  sent: number
  delivered: number
  bounced: number
}

export interface CommsSummaryPayload {
  /** The workspace the read key opens, so an app holding several can tell them apart. */
  workspace: { id: string, name: string }
  sent: number
  delivered: number
  bounced: number
  suppressed: number
  contacts: number
  activeContacts: number
  deliveryRate: number | null
  bounceRate: number | null
  domains: CommsSummaryDomain[]
  recentSends: CommsSummarySend[]
  timeseries: CommsSummaryDay[]
}

export interface CommsSummaryDeps {
  authenticateReadKey: (key: string) => Promise<ReadPrincipal | null>
  loadSummary: (teamId: number) => Promise<CommsSummaryPayload>
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

/** A stored time as ISO 8601. Postgres answers a Date, SQLite text in UTC that does not say so. */
function isoTime(value: unknown): string | null {
  if (!value)
    return null
  const text = value instanceof Date ? value : String(value).replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/, '$1T$2Z')
  const at = new Date(text)
  return Number.isNaN(at.getTime()) ? null : at.toISOString()
}

function toNum(v: unknown): number {
  const n = Number(v ?? 0)
  return Number.isFinite(n) ? n : 0
}

export async function queryCommsSummary(teamId: number): Promise<CommsSummaryPayload> {
  const fourteenDaysAgo = new Date(Date.now() - 14 * 86_400_000).toISOString()

  const [teamRows, sendStats, contactStats, domainRows, recentRows, dayRows] = await Promise.all([
    sqlRun('SELECT name FROM teams WHERE id = ?', [teamId]),
    sqlRun(
      `SELECT
        COALESCE(SUM(CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END), 0) AS sent,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) IN ('sent', 'delivered') THEN (CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END) ELSE 0 END), 0) AS delivered,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) IN ('bounced', 'bounce', 'failed', 'rejected') THEN (CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END) ELSE 0 END), 0) AS bounced,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) = 'suppressed' THEN 1 ELSE 0 END), 0) AS suppressed
      FROM app_sends WHERE team_id = ? AND CAST(status AS TEXT) <> 'sending'`,
      [teamId],
    ),
    sqlRun(
      `SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) = 'active' THEN 1 ELSE 0 END), 0) AS active
      FROM contacts WHERE team_id = ?`,
      [teamId],
    ),
    sqlRun(
      'SELECT domain, status, verified_at, last_checked_at FROM sender_domains WHERE team_id = ? ORDER BY created_at DESC LIMIT 20',
      [teamId],
    ),
    sqlRun(
      'SELECT id, from_address, subject, status, recipient_count, authenticated, created_at FROM app_sends WHERE team_id = ? ORDER BY created_at DESC LIMIT 20',
      [teamId],
    ),
    sqlRun(
      `SELECT
        ${IS_POSTGRES ? 'to_char(created_at, \'YYYY-MM-DD\')' : 'date(created_at)'} AS day,
        COALESCE(SUM(CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END), 0) AS sent,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) IN ('sent', 'delivered') THEN (CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END) ELSE 0 END), 0) AS delivered,
        COALESCE(SUM(CASE WHEN CAST(status AS TEXT) IN ('bounced', 'bounce', 'failed', 'rejected') THEN (CASE WHEN recipient_count > 0 THEN recipient_count ELSE 1 END) ELSE 0 END), 0) AS bounced
      FROM app_sends
      WHERE team_id = ? AND created_at >= ? AND CAST(status AS TEXT) <> 'sending'
      GROUP BY day
      ORDER BY day ASC`,
      [teamId, fourteenDaysAgo],
    ),
  ])

  const sent = toNum(sendStats[0]?.sent)
  const delivered = toNum(sendStats[0]?.delivered)
  const bounced = toNum(sendStats[0]?.bounced)
  const suppressed = toNum(sendStats[0]?.suppressed)
  const contacts = toNum(contactStats[0]?.total)
  const activeContacts = toNum(contactStats[0]?.active)
  const deliveryRate = sent > 0 ? Math.round((delivered / sent) * 1000) / 10 : null
  const bounceRate = sent > 0 ? Math.round((bounced / sent) * 1000) / 10 : null

  return {
    workspace: { id: String(teamId), name: String(teamRows[0]?.name ?? '') },
    sent,
    delivered,
    bounced,
    suppressed,
    contacts,
    activeContacts,
    deliveryRate,
    bounceRate,
    domains: domainRows.map(r => ({
      domain: String(r.domain ?? ''),
      status: String(r.status ?? 'pending'),
      verifiedAt: isoTime(r.verified_at),
      lastCheckedAt: isoTime(r.last_checked_at),
    })),
    recentSends: recentRows.map(r => ({
      id: String(r.id ?? ''),
      from: String(r.from_address ?? ''),
      subject: String(r.subject ?? ''),
      status: String(r.status ?? 'sent'),
      recipientCount: toNum(r.recipient_count) || 1,
      authenticated: r.authenticated === true || r.authenticated === 1 || r.authenticated === '1',
      createdAt: isoTime(r.created_at),
    })),
    timeseries: dayRows.map(r => ({
      date: String(r.day ?? ''),
      sent: toNum(r.sent),
      delivered: toNum(r.delivered),
      bounced: toNum(r.bounced),
    })),
  }
}

export async function handleCommsSummaryRequest(
  headers: { get: (name: string) => string | null },
  deps: CommsSummaryDeps = {
    authenticateReadKey: key => commshqAdapter.authenticateReadKey?.(key) ?? Promise.resolve(null),
    loadSummary: queryCommsSummary,
  },
): Promise<Response> {
  const key = bearerKey(headers.get('authorization'))
  if (!key)
    return json({ error: 'unauthorized' }, 401)

  const principal = await deps.authenticateReadKey(key)
  if (!principal)
    return json({ error: 'unauthorized' }, 401)

  const teamId = Number(principal.owner)
  if (!Number.isFinite(teamId))
    return json({ error: 'unauthorized' }, 401)

  const payload = await deps.loadSummary(teamId)
  return json(payload, 200)
}
