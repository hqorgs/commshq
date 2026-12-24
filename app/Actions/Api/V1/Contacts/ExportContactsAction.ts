import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import AudienceExport from '../../../../Models/AudienceExport'
import { contactFilter, contactsWhere } from '../../../../Support/contactList'
import { toCsv } from '../../../../Support/csv'
import { sqlRun } from '../../../../Support/sqlRun'
import { canManageTeam } from '../../../../Support/teamAccess'
import { teamWriter } from '../../../../Support/teamWriter'

const PAGE = 2_000
const COLUMNS = ['email', 'phone', 'first_name', 'last_name', 'status', 'source', 'created_at', 'last_engaged_at'] as const
const when = (value: unknown): unknown => (value instanceof Date ? value.toISOString() : value)

/**
 * The contacts a filter names, as a CSV file.
 *
 * A `POST`, though it changes no contact: it takes the whole list out of the
 * workspace, so it needs the same proof of who is asking as a write does, and
 * is kept with what was taken.
 */
export default new Action({
  name: 'Export Contacts',
  description: 'Downloads the workspace\'s contacts, or an audience, as CSV',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    if (!canManageTeam(writer.role)) return response.json({ error: 'Exporting contacts requires an admin or owner role' }, 403)

    const filter = contactFilter(request)
    const { sql, params } = contactsWhere(teamId, filter)
    const rows: unknown[][] = [['Email', 'Phone', 'First name', 'Last name', 'Status', 'Source', 'Added', 'Last engaged']]
    let after = 0
    while (true) {
      const page = await sqlRun(`SELECT c.id, ${COLUMNS.map(column => `c.${column}`).join(', ')} ${sql} AND c.id > ? ORDER BY c.id LIMIT ${PAGE}`, [...params, after])
      if (page.length === 0) break
      after = Number(page.at(-1)!.id)
      rows.push(...page.map(row => COLUMNS.map(column => when(row[column]))))
    }
    const at = new Date().toISOString()
    const record = await AudienceExport.forceCreate({ team_id: teamId, ...(filter.audienceId ? { audience_id: filter.audienceId } : {}), status: 'completed', filters: JSON.stringify(filter), rowCount: rows.length - 1, completedAt: at })
    await writer.audit('contacts.exported', { type: 'AudienceExport', id: Number(record.id) }, { rows: rows.length - 1 })
    return new Response(toCsv(rows), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="contacts-${at.slice(0, 10)}.csv"`, 'cache-control': 'no-store' } })
  },
})
