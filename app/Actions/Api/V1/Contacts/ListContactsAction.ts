import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { contactFilter, contactsWhere } from '../../../../Support/contactList'
import { sqlRun } from '../../../../Support/sqlRun'
import { canManageTeam, isReadOnlyRole } from '../../../../Support/teamAccess'

/** In place of the generated listing, which cannot be asked for one audience, and orders people added in the same moment differently on every page. */
export default new Action({
  name: 'List Contacts',
  description: 'The workspace\'s contacts, by audience, status or search, newest first',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId
    if (!teamId) return response.json({ error: 'Active team required' }, 403)
    const page = Math.max(1, Math.trunc(Number(request.get('page')) || 1))
    const perPage = Math.min(100, Math.max(1, Math.trunc(Number(request.get('per_page')) || 25)))
    const { sql, params } = contactsWhere(teamId, contactFilter(request))
    const [rows, count] = await Promise.all([
      sqlRun(`SELECT c.id, c.uuid, c.email, c.phone, c.first_name, c.last_name, c.status, c.source, c.last_engaged_at, c.created_at, c.updated_at ${sql} ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`, [...params, perPage, (page - 1) * perPage]),
      sqlRun(`SELECT COUNT(*) AS total ${sql}`, params),
    ])
    const total = Number(count[0]?.total ?? 0)
    return response.json({ data: rows.map(row => ({ ...row, id: Number(row.id) })), page, per_page: perPage, total, has_more_pages: page * perPage < total, can: { write: !isReadOnlyRole(membership.role), manage: canManageTeam(membership.role) } })
  },
})
