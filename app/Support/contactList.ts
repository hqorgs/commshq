import type { RequestInstance } from '@stacksjs/types'

const STATUSES = new Set(['active', 'pending', 'unsubscribed', 'suppressed', 'archived'])

export interface ContactFilter { audienceId: number | null, status: string | null, search: string }

export function contactFilter(request: RequestInstance): ContactFilter {
  const audience = Number(request.get('audience') || 0)
  const status = String(request.get('status') || '')
  return {
    audienceId: Number.isSafeInteger(audience) && audience > 0 ? audience : null,
    status: STATUSES.has(status) ? status : null,
    search: String(request.get('search') || '').trim().slice(0, 100),
  }
}

/** The contacts a filter names, as the end of a statement whose contacts are `c`. */
export function contactsWhere(teamId: number, filter: ContactFilter): { sql: string, params: unknown[] } {
  const parts = ['c.team_id = ?']
  const params: unknown[] = [teamId]
  if (filter.status) {
    parts.push('c.status = ?')
    params.push(filter.status)
  }
  if (filter.audienceId) {
    parts.push('EXISTS (SELECT 1 FROM audience_memberships m WHERE m.team_id = c.team_id AND m.contact_id = c.id AND m.audience_id = ? AND m.status = ?)')
    params.push(filter.audienceId, 'active')
  }
  if (filter.search) {
    const like = `%${filter.search.toLowerCase().replace(/[\\%_]/g, char => `\\${char}`)}%`
    parts.push(`(${['email', 'first_name', 'last_name', 'phone'].map(column => `LOWER(c.${column}) LIKE ? ESCAPE '\\'`).join(' OR ')})`)
    params.push(like, like, like, like)
  }
  return { sql: `FROM contacts c WHERE ${parts.join(' AND ')}`, params }
}
