/**
 * What a signup form asks, and the HTML that puts it on somebody's page.
 *
 * A form's settings live in its `schema_document`, which `SubscribeAction`
 * reads through `app/Support/formSettings.ts`. This is the other side: it
 * turns that document into something a person can edit, and back, leaving any
 * key it does not know (a connected app writes its own) exactly as it was.
 *
 * The code is a plain HTML form. It needs no script: the browser posts it and
 * CommsHQ answers with a page, so a signup works before, and without, any
 * JavaScript on the page around it.
 */

/** Kept in step with `BUILT_IN_FIELDS` on the server, in the case a question's name is made in. */
const TAKEN_NAMES = new Set(['email', 'firstname', 'lastname', 'first_name', 'last_name', 'phone', 'smsconsent', 'jurisdiction', '_token'])
const BUILT_IN = new Set(['email', 'firstName', 'lastName', 'phone', 'smsConsent', 'jurisdiction', 'password', '_token'])

export const FORM_QUESTIONS_MAX = 20
export const FORM_LIST_NAME_MAX = 120

export interface FormQuestion {
  name: string
  label: string
}

/** What the settings panel holds. Lists are typed one to a line. */
export interface FormSettingsDraft {
  name: string
  doubleOptIn: boolean
  audienceId: number
  listName: string
  senderIdentityId: number
  successUrl: string
  askFirstName: boolean
  askLastName: boolean
  askTexts: boolean
  questions: string
  sites: string
}

type FormDocument = Record<string, unknown>

/** The stored document, whichever way the database handed it over. */
export function parseDocument(value: unknown): FormDocument {
  let doc = value
  if (typeof doc === 'string') {
    try {
      doc = JSON.parse(doc)
    }
    catch {
      return {}
    }
  }
  return doc && typeof doc === 'object' && !Array.isArray(doc) ? doc as FormDocument : {}
}

function fieldName(field: unknown): string {
  const name = field && typeof field === 'object' ? (field as { name?: unknown }).name : field
  return typeof name === 'string' ? name : ''
}

function fieldsOf(doc: FormDocument): unknown[] {
  return Array.isArray(doc.fields) ? doc.fields : []
}

/** The form's own questions: every field besides the ones each form has. */
export function questionsOf(document: unknown): FormQuestion[] {
  return fieldsOf(parseDocument(document))
    .map((field) => {
      const name = fieldName(field)
      const label = field && typeof field === 'object' ? (field as { label?: unknown }).label : ''
      return { name, label: typeof label === 'string' && label.trim() ? label.trim() : name }
    })
    .filter(question => /^[\w-]{1,64}$/.test(question.name) && !BUILT_IN.has(question.name))
}

const text = (value: unknown) => typeof value === 'string' ? value : ''
const positive = (value: unknown) => Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : 0

export interface FormSettingsRow {
  name?: string | null
  double_opt_in?: boolean | number | null
  audience_id?: number | string | null
  schema_document?: unknown
}

export function toFormSettings(row: FormSettingsRow): FormSettingsDraft {
  const doc = parseDocument(row.schema_document)
  const names = fieldsOf(doc).map(fieldName)
  return {
    name: (row.name || '').trim(),
    doubleOptIn: row.double_opt_in === true || row.double_opt_in === 1,
    audienceId: positive(row.audience_id),
    listName: text(doc.listName),
    senderIdentityId: positive(doc.senderIdentityId),
    successUrl: text(doc.successUrl),
    askFirstName: names.includes('firstName'),
    askLastName: names.includes('lastName'),
    askTexts: doc.smsOptIn === true,
    questions: questionsOf(doc).map(question => question.label).join('\n'),
    sites: (Array.isArray(doc.allowedOrigins) ? doc.allowedOrigins : []).filter(site => typeof site === 'string').join('\n'),
  }
}

export function settingsChanged(now: FormSettingsDraft, before: FormSettingsDraft): boolean {
  return (Object.keys(before) as Array<keyof FormSettingsDraft>).some(key => now[key] !== before[key])
}

const linesOf = (value: string) => value.split('\n').map(line => line.trim()).filter(Boolean)

function webAddress(value: string): URL | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  }
  catch {
    return null
  }
}

/** "Company size" is sent as `company_size`. A label with no Latin letters is numbered. */
function nameFor(label: string, position: number): string {
  const name = label.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 64)
  return name || `question_${position + 1}`
}

/** The questions as typed. One that was there before keeps its name, so its answers stay together. */
function readQuestions(value: string, before: FormQuestion[]): FormQuestion[] {
  return linesOf(value).map((label, position) => before.find(question => question.label === label) ?? { name: nameFor(label, position), label })
}

/** Why the settings cannot be saved, or nothing. */
export function settingsError(draft: FormSettingsDraft, document?: unknown): string {
  const name = draft.name.trim()
  if (name.length < 2 || name.length > 160)
    return 'A form name is between 2 and 160 characters.'
  if (draft.listName.trim().length > FORM_LIST_NAME_MAX)
    return `The name subscribers see can be at most ${FORM_LIST_NAME_MAX} characters.`
  if (draft.successUrl.trim() && !webAddress(draft.successUrl.trim()))
    return 'The page to go to afterwards has to be a full address, starting with https://.'
  for (const site of linesOf(draft.sites)) {
    if (!webAddress(site))
      return `${site} is not a full web address. Write it like https://example.com.`
  }

  const questions = readQuestions(draft.questions, questionsOf(document))
  if (questions.length > FORM_QUESTIONS_MAX)
    return `A form can ask at most ${FORM_QUESTIONS_MAX} questions of its own.`
  const seen = new Set<string>()
  for (const question of questions) {
    if (question.name.includes('password'))
      return 'A signup form cannot ask for a password.'
    if (TAKEN_NAMES.has(question.name))
      return `"${question.label}" is already part of the form. Use the choices above for it.`
    if (question.label.length > 120)
      return 'A question can be at most 120 characters.'
    if (seen.has(question.name))
      return `"${question.label}" is there twice.`
    seen.add(question.name)
  }
  return ''
}

/** The PATCH body. Keys of the document this page does not edit are sent back as they were. */
export function settingsPayload(draft: FormSettingsDraft, document: unknown): { name: string, double_opt_in: boolean, audience_id: number | null, schema_document: string } {
  const before = parseDocument(document)
  const { listName, senderIdentityId, successUrl, allowedOrigins, smsOptIn, ...rest } = before
  const known = new Map(fieldsOf(before).map(field => [fieldName(field), field] as const))
  const field = (name: string, fresh: object) => {
    const old = known.get(name)
    return old && typeof old === 'object' ? { ...old, ...fresh } : { name, ...fresh }
  }

  const fields = [
    field('email', { type: 'email', required: true }),
    ...(draft.askFirstName ? [field('firstName', { type: 'text' })] : []),
    ...(draft.askLastName ? [field('lastName', { type: 'text' })] : []),
    ...(draft.askTexts ? [field('phone', { type: 'tel' })] : []),
    ...readQuestions(draft.questions, questionsOf(before)).map(question => field(question.name, { label: question.label })),
  ]
  const sites = [...new Set(linesOf(draft.sites).map(site => webAddress(site)?.origin).filter(Boolean))]

  return {
    name: draft.name.trim(),
    double_opt_in: draft.doubleOptIn,
    audience_id: draft.audienceId || null,
    schema_document: JSON.stringify({
      ...rest,
      fields,
      ...(draft.listName.trim() ? { listName: draft.listName.trim() } : {}),
      ...(draft.senderIdentityId ? { senderIdentityId: draft.senderIdentityId } : {}),
      ...(draft.successUrl.trim() ? { successUrl: draft.successUrl.trim() } : {}),
      ...(sites.length ? { allowedOrigins: sites } : {}),
      ...(draft.askTexts ? { smsOptIn: true } : {}),
    }),
  }
}

function escape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * The HTML to paste into a page.
 *
 * Unstyled, so it takes the look of the page it is on. The box for texts is
 * never ticked beforehand and says what is being agreed to: a phone number
 * alone is not a yes to be texted.
 */
export function embedCode(input: { origin: string, submitPath: string, name: string, document: unknown }): string {
  const doc = parseDocument(input.document)
  const names = fieldsOf(doc).map(fieldName)
  const from = escape(text(doc.listName).trim() || input.name)
  const lines = [
    `<form action="${escape(input.origin.replace(/\/+$/, '') + input.submitPath)}" method="post" accept-charset="utf-8">`,
    '  <p><label>Email address<br><input type="email" name="email" autocomplete="email" required></label></p>',
  ]
  if (names.includes('firstName'))
    lines.push('  <p><label>First name<br><input type="text" name="firstName" autocomplete="given-name"></label></p>')
  if (names.includes('lastName'))
    lines.push('  <p><label>Last name<br><input type="text" name="lastName" autocomplete="family-name"></label></p>')
  for (const question of questionsOf(doc))
    lines.push(`  <p><label>${escape(question.label)}<br><input type="text" name="${escape(question.name)}"></label></p>`)
  if (doc.smsOptIn === true) {
    lines.push(
      '  <p><label>Mobile number (optional)<br><input type="tel" name="phone" autocomplete="tel"></label></p>',
      `  <p><label><input type="checkbox" name="smsConsent" value="yes"> Text me marketing messages from ${from}. Message frequency varies. Message and data rates may apply. Reply STOP to stop or HELP for help. You do not have to agree to buy anything.</label></p>`,
    )
  }
  lines.push('  <p><button type="submit">Subscribe</button></p>', '</form>')
  return lines.join('\n')
}
