/**
 * The audience page's requests, and the rows and messages it makes of them.
 *
 * A module rather than part of the page's `<script client>`, so the query
 * building and the wording can be tested without a browser. The endpoints are
 * the actions in `app/Actions/Api/V1/Contacts` and `.../Audiences`; reading,
 * naming and renaming an audience is the generated `/api/v1/audiences`.
 */

/** A contact exactly as the generated endpoint returns it: snake_case columns. */
export interface ContactRow {
  id: number
  uuid?: string
  email?: string | null
  phone?: string | null
  first_name?: string | null
  last_name?: string | null
  status?: string | null
  source?: string | null
  last_engaged_at?: string | null
  created_at?: string | null
}

export interface ContactListResponse {
  data?: ContactRow[]
  has_more_pages?: boolean
  total?: number
  /** What the person asking may do: change contacts, and take them out of the workspace. */
  can?: { write?: boolean, manage?: boolean }
}

/** What the page asks for. */
export interface ContactQuery {
  page?: number
  perPage?: number
  search?: string
  /** One of the `status` enum values, or empty for every status. */
  status?: string
  /** An audience's id, or 0 for everybody. */
  audience?: number
}

export const CONTACTS_ENDPOINT = '/api/v1/contacts'

export const CONTACTS_PER_PAGE = 25

/**
 * The statuses a contact can hold, as the model's own enum declares them,
 * paired with the words a person reading the table should see.
 *
 * `suppressed` is deliberately not shortened to "blocked": suppression here is
 * the consent ledger's decision and is what stops a send, so the table says the
 * same word the delivery path does.
 */
export const CONTACT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'unsubscribed', label: 'Unsubscribed' },
  { value: 'suppressed', label: 'Suppressed' },
  { value: 'archived', label: 'Archived' },
] as const

/** The listing's address. What is not asked for is left out. Newest first is the endpoint's own order. */
export function contactsUrl(query: ContactQuery = {}): string {
  const params = new URLSearchParams()
  const page = Math.max(1, Math.trunc(query.page ?? 1))
  if (page > 1)
    params.set('page', String(page))
  params.set('per_page', String(Math.max(1, Math.trunc(query.perPage ?? CONTACTS_PER_PAGE))))
  const search = (query.search ?? '').trim()
  if (search)
    params.set('search', search)
  if (query.status)
    params.set('status', query.status)
  if (query.audience)
    params.set('audience', String(query.audience))
  return `${CONTACTS_ENDPOINT}?${params.toString()}`
}

/** A contact as the table renders it. */
export interface ContactView {
  id: number
  /** Their name, or the address itself when that is all we hold. */
  name: string
  /** The channel we can actually reach them on, preferring email. */
  address: string
  source: string
  status: string
  statusLabel: string
  lastSeen: string
  email: string
  phone: string
  firstName: string
  lastName: string
}

/** The words for a status, falling back to the raw value rather than hiding it. */
export function statusLabel(status?: string | null): string {
  const known = CONTACT_STATUSES.find(item => item.value === status)
  return known ? known.label : (status || 'Unknown')
}

/**
 * A date a person can read, in their own locale, or an em-dash-free placeholder.
 *
 * A lone hyphen rather than "Never": a contact with no recorded engagement may
 * have been created a minute ago, and "Never" reads as a judgement about them
 * instead of an absence in our own data.
 */
export function formatSeen(value?: string | null, locale?: string): string {
  if (!value)
    return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime()))
    return '-'
  return date.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' })
}

/** Normalize one API row into the shape the table renders. */
export function toContactView(row: ContactRow, locale?: string): ContactView {
  const name = [row.first_name, row.last_name].filter(Boolean).join(' ').trim()
  const address = row.email || row.phone || ''
  return {
    id: row.id,
    name: name || address || `Contact ${row.id}`,
    address,
    source: sourceLabel(row.source),
    status: row.status || '',
    statusLabel: statusLabel(row.status),
    lastSeen: formatSeen(row.last_engaged_at, locale),
    email: row.email || '',
    phone: row.phone || '',
    firstName: row.first_name || '',
    lastName: row.last_name || '',
  }
}

/** Where they came from, without the id a form or an import is stored under. */
export function sourceLabel(source?: string | null): string {
  const value = (source || '').trim()
  const kind = value.split(':')[0]
  if (kind === 'form')
    return 'Signup form'
  if (kind === 'import')
    return 'Import'
  if (value === 'dashboard')
    return 'Added by hand'
  return value || 'Unknown'
}

/** Normalize a whole response, tolerating a body that carries no rows. */
export function toContactViews(body: ContactListResponse | null | undefined, locale?: string): ContactView[] {
  return (body?.data ?? []).map(row => toContactView(row, locale))
}

/**
 * What to tell someone when the request failed.
 *
 * The status is the whole difference between "your session ended" and "we are
 * broken", and the page says which rather than printing one apology for both.
 * 401 and 403 are separate: the page gate already proved the caller is signed
 * in, so a 403 here means the account belongs to no active team, which is a
 * different thing to fix and not something signing in again repairs.
 */
export function listErrorMessage(status: number): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to see your contacts.'
  if (status === 403)
    return 'This account is not an active member of a workspace, so it has no contacts to show.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  if (status >= 500)
    return 'Contacts could not be loaded because the API is not answering.'
  return `Contacts could not be loaded (${status}).`
}

export const AUDIENCES_ENDPOINT = '/api/v1/audiences'
export const AUDIENCE_NAME_MAX = 120

export function audienceListUrl(): string {
  return `${AUDIENCES_ENDPOINT}?per_page=100&sort=name`
}

export interface AudienceView { id: number, name: string, size: number }

export function toAudienceViews(body: unknown): AudienceView[] {
  const rows = (body as { data?: Array<Record<string, unknown>> } | null)?.data ?? []
  return rows.map(row => ({ id: Number(row.id), name: String(row.name ?? '').trim() || `Audience ${row.id}`, size: Number(row.member_count) || 0 }))
}

/** What one refused request says: the server's words where it gave some a person can read. */
export function changeError(body: unknown, status: number, fallback: string): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to carry on.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  const text = String((body as { error?: unknown } | null)?.error ?? '').trim()
  if (status < 500 && text && text.length <= 240)
    return text
  return status === 403 ? 'Your role in this workspace does not allow that.' : fallback
}

/** The largest file the page reads. It is sent as text, in one request. */
export const IMPORT_FILE_MAX = 5_000_000

/** Why a file cannot be sent, or an empty string when it can. */
export function importFileError(file: { name: string, size: number } | null | undefined): string {
  if (!file)
    return 'Choose a CSV file first.'
  if (/\.(?:xlsx?|numbers|ods)$/i.test(file.name))
    return 'That is a spreadsheet. Save or export it as CSV, then choose the CSV file.'
  if (file.size > IMPORT_FILE_MAX)
    return 'That file is larger than 5 MB. Split it and import each part.'
  return ''
}

export interface ImportReport { summary: string, notes: string[], rejected: string[] }

const people = (count: number): string => `${count.toLocaleString('en-US')} ${count === 1 ? 'person' : 'people'}`

/** What an import did, in the order somebody would ask. */
export function toImportReport(body: unknown): ImportReport {
  const data = ((body as { data?: unknown } | null)?.data ?? {}) as Record<string, unknown>
  const number = (key: string): number => Number(data[key]) || 0
  const rows = Array.isArray(data.rejected) ? data.rejected as Array<{ row?: unknown, reason?: unknown }> : []
  const notes: string[] = []
  if (number('updated') > 0)
    notes.push(`${people(number('updated'))} already here had missing details filled in.`)
  if (number('unchanged') > 0)
    notes.push(`${people(number('unchanged'))} already here needed no change.`)
  if (number('heldBack') > 0)
    notes.push(`${people(number('heldBack'))} unsubscribed or bounced before, so nothing will be sent to them.`)
  if (number('overLimit') > 0)
    notes.push(`${people(number('overLimit'))} did not fit in this workspace's plan and were left out.`)
  const refused = number('rejectedCount')
  if (refused > 0)
    notes.push(`${refused.toLocaleString('en-US')} ${refused === 1 ? 'row was' : 'rows were'} not usable${refused > rows.length ? `. The first ${rows.length} are listed` : ''}.`)
  return {
    summary: `${people(number('created'))} added from ${number('total').toLocaleString('en-US')} ${number('total') === 1 ? 'row' : 'rows'}.`,
    notes,
    rejected: rows.map(row => `Row ${row.row}: ${row.reason}`),
  }
}
