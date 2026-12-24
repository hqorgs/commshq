/**
 * Segments for the page: the requests, the rules in words, and the rule being
 * written.
 *
 * A segment is its rules, and its size is counted each time it is listed, so
 * nothing here remembers one. The rules are checked again by
 * `app/Support/segments.ts`, which also turns them into the query; what each
 * field may be compared by has to agree with it, and a test holds it to that.
 */
import type { AudienceOption } from './campaigns-query'
import { formatCount } from './workspace-summary'

export const SEGMENTS_ENDPOINT = '/api/v1/segments'
export const SEGMENT_PREVIEW_ENDPOINT = `${SEGMENTS_ENDPOINT}/preview`
export const SEGMENTS_PER_PAGE = 25
export const SEGMENT_NAME_MAX = 120
export const SEGMENT_DESCRIPTION_MAX = 500
export const SEGMENT_RULES_MAX = 10
export const SEGMENT_DAYS_MAX = 3650

export interface SegmentRule {
  field: string
  operator: string
  value: string | number | null
}

export const SEGMENT_MATCH_TYPES = [
  { value: 'all', label: 'Every rule' },
  { value: 'any', label: 'Any rule' },
] as const

/** What a rule can be about. */
export const RULE_KINDS = [
  { value: 'audience', label: 'Audience' },
  { value: 'added', label: 'When they were added' },
  { value: 'source', label: 'Where they came from' },
  { value: 'email', label: 'Email address' },
  { value: 'ordered', label: 'Store orders' },
  { value: 'campaign', label: 'Campaigns sent to them' },
  { value: 'answer', label: 'An answer on a form' },
] as const

interface Choice { value: string, label: string }

/** How each kind of rule compares, in the words of its button. */
const COMPARISONS: Record<string, Choice[]> = {
  audience: [{ value: 'equals', label: 'Is in' }, { value: 'not_equals', label: 'Is not in' }],
  added: [{ value: 'less_than', label: 'In the last' }, { value: 'greater_than', label: 'More than' }],
  source: [{ value: 'equals', label: 'Came from' }, { value: 'not_equals', label: 'Did not come from' }],
  email: [{ value: 'contains', label: 'Contains' }],
  ordered: [{ value: 'exists', label: 'Has ordered' }, { value: 'not_exists', label: 'Has not ordered' }],
  campaign: [{ value: 'exists', label: 'Was sent one' }, { value: 'not_exists', label: 'Was not sent one' }],
  answer: [{ value: 'equals', label: 'Is' }, { value: 'contains', label: 'Contains' }, { value: 'exists', label: 'Was given' }, { value: 'not_exists', label: 'Was not given' }],
}

export const RULE_SOURCES: Choice[] = [
  { value: 'form', label: 'A signup form' },
  { value: 'import', label: 'An import' },
  { value: 'app', label: 'A connected app' },
  { value: 'dashboard', label: 'Added by hand' },
]
const SOURCE_WORDS: Record<string, string> = { form: 'a signup form', import: 'an import', app: 'a connected app', dashboard: 'being added by hand' }

export const comparisonsFor = (kind: string): Choice[] => COMPARISONS[kind] ?? []

/** A rule as the form edits it: every field a string, as inputs hold them. */
export interface RuleDraft {
  kind: string
  operator: string
  /** Which answer, for a rule about one. */
  answer: string
  value: string
}

export const newRule = (kind = 'audience'): RuleDraft => ({ kind, operator: comparisonsFor(kind)[0]?.value ?? '', answer: '', value: '' })

/** What the form has to ask for besides the comparison. */
export function valueKind(draft: Pick<RuleDraft, 'kind' | 'operator'>): 'audience' | 'source' | 'days' | 'text' | 'none' {
  if (draft.kind === 'audience' || draft.kind === 'source')
    return draft.kind
  if (['added', 'ordered', 'campaign'].includes(draft.kind))
    return 'days'
  return draft.operator === 'exists' || draft.operator === 'not_exists' ? 'none' : 'text'
}

export function toRuleDraft(rule: SegmentRule): RuleDraft {
  const about = rule.field.startsWith('answer:')
  return { kind: about ? 'answer' : rule.field, operator: rule.operator, answer: about ? rule.field.slice(7) : '', value: rule.value === null ? '' : String(rule.value) }
}

/** The rule a draft describes, or what is missing from it. */
export function fromRuleDraft(draft: RuleDraft): { rule: SegmentRule, error: '' } | { rule: null, error: string } {
  const no = (error: string) => ({ rule: null, error })
  if (!comparisonsFor(draft.kind).some(item => item.value === draft.operator))
    return no('Choose how the rule compares.')
  const field = draft.kind === 'answer' ? `answer:${draft.answer}` : draft.kind
  const yes = (value: SegmentRule['value']) => ({ rule: { field, operator: draft.operator, value }, error: '' as const })
  if (draft.kind === 'answer' && !draft.answer)
    return no('Choose which answer the rule is about.')

  const value = draft.value.trim()
  switch (valueKind(draft)) {
    case 'audience':
      return Number(value) > 0 ? yes(Number(value)) : no('Choose an audience.')
    case 'source':
      return RULE_SOURCES.some(item => item.value === value) ? yes(value) : no('Choose where they came from.')
    case 'days': {
      if (!value && draft.kind !== 'added')
        return yes(null)
      const days = Number(value)
      return Number.isInteger(days) && days >= 1 && days <= SEGMENT_DAYS_MAX ? yes(days) : no(`Give a whole number of days, from 1 to ${SEGMENT_DAYS_MAX}.`)
    }
    case 'text':
      if (!value)
        return no('Write what to look for.')
      return value.length <= 200 ? yes(value) : no('What to look for can be at most 200 characters.')
    default:
      return yes(null)
  }
}

/** A rule as a sentence about a contact. */
export function ruleText(rule: SegmentRule, audiences: Pick<AudienceOption, 'id' | 'name'>[] = []): string {
  const not = rule.operator.startsWith('not_')
  const days = `${rule.value} ${Number(rule.value) === 1 ? 'day' : 'days'}`
  const recently = rule.value === null ? '' : ` in the last ${days}`
  switch (rule.field) {
    case 'audience':
      return `Is ${not ? 'not ' : ''}in ${audiences.find(item => item.id === Number(rule.value))?.name ?? `audience ${rule.value}`}`
    case 'added':
      return rule.operator === 'less_than' ? `Was added in the last ${days}` : `Was added more than ${days} ago`
    case 'source':
      return `${not ? 'Did not come' : 'Came'} from ${SOURCE_WORDS[String(rule.value)] ?? rule.value}`
    case 'email':
      return `Email address contains "${rule.value}"`
    case 'ordered':
      return not ? (recently ? `Has not ordered${recently}` : 'Has never ordered') : `Has ordered${recently}`
    case 'campaign':
      return not ? (recently ? `Was not sent a campaign${recently}` : 'Was never sent a campaign') : `Was sent a campaign${recently}`
  }
  const name = rule.field.replace(/^answer:/, '')
  if (rule.operator === 'exists' || rule.operator === 'not_exists')
    return `${not ? 'Did not answer' : 'Answered'} "${name}"`
  return `Answer to "${name}" ${rule.operator === 'contains' ? 'contains' : 'is'} "${rule.value}"`
}

/** A segment as the endpoint answers it. */
export interface SegmentRow {
  id: number
  name?: string | null
  description?: string | null
  match_type?: string | null
  rules?: SegmentRule[] | null
  people?: number | null
}

export interface SegmentView {
  id: number
  name: string
  description: string
  matchLabel: string
  rules: { key: string, text: string }[]
  peopleLabel: string
  /** What the form opens with. */
  form: SegmentForm
}

export interface SegmentForm {
  name: string
  description: string
  matchType: string
  rules: SegmentRule[]
}

export const EMPTY_SEGMENT: SegmentForm = { name: '', description: '', matchType: 'all', rules: [] }

export function peopleLabel(count: number | null | undefined, locale?: string): string {
  const people = Math.max(0, Number(count) || 0)
  return `${formatCount(people, locale)} ${people === 1 ? 'person' : 'people'}`
}

export function toSegmentView(row: SegmentRow, audiences: Pick<AudienceOption, 'id' | 'name'>[] = [], locale?: string): SegmentView {
  const rules = row.rules ?? []
  const matchType = row.match_type === 'any' ? 'any' : 'all'
  return {
    id: Number(row.id),
    name: (row.name || '').trim() || `Segment ${row.id}`,
    description: (row.description || '').trim(),
    matchLabel: rules.length === 0 ? 'No rules yet, so nobody is in it' : rules.length === 1 ? 'Everyone who' : `Everyone who matches ${matchType === 'any' ? 'any' : 'all'} of these`,
    rules: rules.map((rule, index) => ({ key: `${index}:${rule.field}:${rule.operator}:${rule.value}`, text: ruleText(rule, audiences) })),
    peopleLabel: peopleLabel(row.people, locale),
    form: { name: row.name || '', description: row.description || '', matchType, rules },
  }
}

export function toSegmentViews(body: { data?: SegmentRow[] } | null | undefined, audiences: Pick<AudienceOption, 'id' | 'name'>[] = [], locale?: string): SegmentView[] {
  return (body?.data ?? []).map(row => toSegmentView(row, audiences, locale))
}

/** Segments to choose between, for a campaign. */
export function toSegmentOptions(body: { data?: SegmentRow[] } | null | undefined): AudienceOption[] {
  return (body?.data ?? []).map(row => ({ id: Number(row.id), name: (row.name || '').trim() || `Segment ${row.id}`, segment: true }))
}

export function segmentsUrl(query: { page?: number, perPage?: number } = {}): string {
  const params = new URLSearchParams()
  const page = Math.max(1, Math.trunc(query.page ?? 1))
  if (page > 1)
    params.set('page', String(page))
  params.set('per_page', String(Math.max(1, Math.trunc(query.perPage ?? SEGMENTS_PER_PAGE))))
  return `${SEGMENTS_ENDPOINT}?${params.toString()}`
}

export const segmentUrl = (id: number): string => `${SEGMENTS_ENDPOINT}/${Math.trunc(Number(id))}`

/** Why a segment cannot be saved yet, or an empty string when it can. */
export function segmentError(form: SegmentForm): string {
  const name = form.name.trim()
  if (!name)
    return 'A segment needs a name.'
  if (name.length > SEGMENT_NAME_MAX)
    return `A segment name can be at most ${SEGMENT_NAME_MAX} characters.`
  if (form.description.trim().length > SEGMENT_DESCRIPTION_MAX)
    return `A description can be at most ${SEGMENT_DESCRIPTION_MAX} characters.`
  return form.rules.length > 0 ? '' : 'Add at least one rule.'
}

export function segmentPayload(form: SegmentForm): { name: string, description: string | null, match_type: string, rules: SegmentRule[] } {
  return { name: form.name.trim(), description: form.description.trim() || null, match_type: form.matchType === 'any' ? 'any' : 'all', rules: form.rules }
}

export function segmentChanged(form: SegmentForm, saved: SegmentForm): boolean {
  return JSON.stringify(segmentPayload(form)) !== JSON.stringify(segmentPayload(saved))
}

/** Who some rules find, as the form says it. */
export interface SegmentPreview { count: string, names: string }

export function toSegmentPreview(body: { data?: { count?: number, sample?: { name?: string, address?: string }[] } } | null | undefined, locale?: string): SegmentPreview {
  const sample = (body?.data?.sample ?? []).map(person => person.name || person.address || '').filter(Boolean)
  const count = Number(body?.data?.count) || 0
  return { count: peopleLabel(count, locale), names: sample.length === 0 ? '' : `${count > sample.length ? 'Newest' : 'They are'}: ${sample.join(', ')}` }
}

export function listErrorMessage(status: number): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to see your segments.'
  if (status === 403)
    return 'This account is not an active member of a workspace, so it has no segments to show.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  if (status >= 500)
    return 'Segments could not be loaded because the API is not answering.'
  return `Segments could not be loaded (${status}).`
}

/** Why a change was refused. The endpoint's own words come first: it knows which campaign or rule is in the way. */
export function saveErrorMessage(status: number, reason?: string | null): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to change segments.'
  if (reason && status < 500)
    return /[.!?]$/.test(reason) ? reason : `${reason}.`
  if (status === 403)
    return 'That request was refused. Reload the page and try again.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  return `That could not be done (${status}).`
}
