import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import Audience from '../../../../Models/Audience'
import AudienceImport from '../../../../Models/AudienceImport'
import { IMPORT_ROWS, importContacts } from '../../../../Support/contacts'
import { parseCsv } from '../../../../Support/csv'
import { teamWriter } from '../../../../Support/teamWriter'

const FIELDS = ['email', 'phone', 'firstName', 'lastName'] as const
type Field = typeof FIELDS[number]

/** The headings other tools give these columns, without spaces, case or punctuation. */
const HEADINGS: Record<Field, string[]> = {
  email: ['email', 'emailaddress', 'mail', 'subscriberemail', 'contactemail'],
  phone: ['phone', 'phonenumber', 'mobile', 'mobilephone', 'cell', 'smsphonenumber', 'telephone'],
  firstName: ['firstname', 'fname', 'givenname', 'first'],
  lastName: ['lastname', 'lname', 'surname', 'familyname', 'last'],
}

/** Which column holds what: as asked, else by its heading. */
function columnsOf(headings: string[], asked: unknown): Partial<Record<Field, number>> {
  const names = headings.map(heading => heading.toLowerCase().replace(/[^a-z]/g, ''))
  const chosen = (asked && typeof asked === 'object' ? asked : {}) as Record<string, unknown>
  const out: Partial<Record<Field, number>> = {}
  for (const field of FIELDS) {
    const index = field in chosen ? headings.indexOf(String(chosen[field] ?? '')) : names.findIndex(name => HEADINGS[field].includes(name))
    if (index >= 0) out[field] = index
  }
  return out
}

/** Bring a CSV of contacts in, in one go, and say what became of every row. */
export default new Action({
  name: 'Import Contacts',
  description: 'Adds the contacts in a CSV file to the workspace, and to an audience',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId, userId } = writer

    const csv = request.get('csv')
    if (typeof csv !== 'string' || !csv.trim()) return response.json({ error: 'Choose a CSV file with a heading row' }, 422)
    const [headings, ...lines] = parseCsv(csv)
    if (!headings || lines.length === 0) return response.json({ error: 'The file has headings and no rows under them' }, 422)
    if (lines.length > IMPORT_ROWS) return response.json({ error: `An import takes up to ${IMPORT_ROWS.toLocaleString('en-US')} rows, and this file has ${lines.length.toLocaleString('en-US')}. Split it and import each part.` }, 422)
    const columns = columnsOf(headings.map(heading => heading.trim()), request.get('mapping'))
    if (columns.email === undefined) return response.json({ error: 'No column of email addresses was found. Name its heading "Email".' }, 422)

    const audienceId = Number(request.get('audienceId') || 0)
    if (audienceId && !await Audience.where('id', audienceId).where('team_id', teamId).first()) return response.json({ error: 'Audience not found' }, 404)
    const consent = [true, 'true', 1, '1'].includes(request.get('consent'))
    const filename = String(request.get('filename') || 'contacts.csv').slice(0, 255)

    const mapping = Object.fromEntries(Object.entries(columns).map(([field, index]) => [field, headings[index]!.trim()]))
    const record = await AudienceImport.forceCreate({ team_id: teamId, ...(audienceId ? { audience_id: audienceId } : {}), filename, status: 'processing', mapping: JSON.stringify(mapping), totalRows: lines.length })
    const id = Number(record.id)
    try {
      const outcome = await importContacts({
        teamId,
        userId,
        rows: lines.map(line => Object.fromEntries(Object.entries(columns).map(([field, index]) => [field, line[index] ?? '']))),
        source: `import:${record.uuid ?? id}`,
        ...(audienceId ? { audienceId } : {}),
        ...(consent ? { consent: 'Everyone in this file agreed to receive email from this workspace' } : {}),
      })
      const rejectedRows = outcome.rejected.length + outcome.overLimit
      await AudienceImport.forceUpdate(id, { status: 'completed', importedRows: outcome.created + outcome.updated + outcome.unchanged, rejectedRows, completedAt: new Date().toISOString() })
      await writer.audit('contacts.imported', { type: 'AudienceImport', id }, { created: outcome.created, updated: outcome.updated, rejected: rejectedRows, consent })
      // Enough of them to see what is wrong with the file.
      return response.json({ data: { id, mapping, total: lines.length, ...outcome, rejected: outcome.rejected.slice(0, 100), rejectedCount: outcome.rejected.length } }, 201)
    }
    catch (error) {
      await AudienceImport.forceUpdate(id, { status: 'failed', completedAt: new Date().toISOString() })
      throw error
    }
  },
})
