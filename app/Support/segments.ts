import type { RequestInstance } from '@stacksjs/types'
import type { SqlRun } from './sqlRun'
import { randomUUID } from 'node:crypto'
import { IS_POSTGRES, JSON_PARAM, sqlRun } from './sqlRun'

/**
 * Who a segment is, worked out when it is asked.
 *
 * A segment is a few rules about contacts, and its members are whoever matches
 * them at that moment. Nothing is stored about who that was: a campaign writes
 * its own recipients down as it starts, and everything else wants the answer
 * as it is now.
 *
 * Only active contacts are ever in one, since nobody else can be sent to.
 * Consent is not a rule: it is checked for each message, whatever the segment.
 */
export const SEGMENT_RULES_MAX = 10
export const SEGMENT_DAYS_MAX = 3650

/** Where a contact came from, by how its `source` starts. */
const SOURCES: Record<string, string> = { form: 'form:', import: 'import:', app: 'app:', dashboard: 'dashboard' }

export interface SegmentRule {
  /** audience, added, source, email, ordered, campaign, or answer:<name>. */
  field: string
  operator: string
  value: string | number | null
}

export interface SegmentDefinition { match: 'all' | 'any', rules: SegmentRule[] }

/** The operators each field takes. */
const OPERATORS: Record<string, string[]> = {
  audience: ['equals', 'not_equals'],
  added: ['less_than', 'greater_than'],
  source: ['equals', 'not_equals'],
  email: ['contains'],
  ordered: ['exists', 'not_exists'],
  campaign: ['exists', 'not_exists'],
  answer: ['equals', 'contains', 'exists', 'not_exists'],
}

const ANSWER = /^answer:([\w-]{1,64})$/
const kindOf = (field: string): string => ANSWER.test(field) ? 'answer' : field
const wholeNumber = (value: unknown, most: number): number | null => {
  const number = typeof value === 'boolean' || value === null || value === '' ? Number.NaN : Number(value)
  return Number.isSafeInteger(number) && number > 0 && number <= most ? number : null
}

/** One rule as it will be kept, or why it cannot be. */
function readRule(input: unknown): SegmentRule | string {
  const { field: rawField, operator: rawOperator, value } = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const field = String(rawField ?? '')
  const operator = String(rawOperator ?? '')
  const kind = kindOf(field)
  if (!Object.hasOwn(OPERATORS, kind))
    return 'A rule is about something this workspace does not know'
  if (!OPERATORS[kind]!.includes(operator))
    return 'A rule compares in a way that does not fit what it is about'

  if (kind === 'audience') {
    const id = wholeNumber(value, Number.MAX_SAFE_INTEGER)
    return id ? { field, operator, value: id } : 'Choose the audience a rule is about'
  }
  if (kind === 'source')
    return Object.hasOwn(SOURCES, String(value)) ? { field, operator, value: String(value) } : 'Choose where the contacts came from'
  if (kind === 'added' || kind === 'ordered' || kind === 'campaign') {
    // "Ever" for an order or a campaign is no number of days at all.
    if (kind !== 'added' && (value === null || value === undefined || value === ''))
      return { field, operator, value: null }
    const days = wholeNumber(value, SEGMENT_DAYS_MAX)
    return days ? { field, operator, value: days } : `A number of days is between 1 and ${SEGMENT_DAYS_MAX}`
  }
  if (operator === 'exists' || operator === 'not_exists')
    return { field, operator, value: null }
  const text = String(value ?? '').trim()
  return text && text.length <= 200 ? { field, operator, value: text } : 'A rule needs up to 200 characters to look for'
}

/** Rules as somebody sent them. */
export function readRules(input: unknown): { ok: true, rules: SegmentRule[] } | { ok: false, error: string } {
  if (!Array.isArray(input) || input.length === 0)
    return { ok: false, error: 'A segment needs at least one rule' }
  if (input.length > SEGMENT_RULES_MAX)
    return { ok: false, error: `A segment can have up to ${SEGMENT_RULES_MAX} rules` }
  const rules: SegmentRule[] = []
  for (const item of input) {
    const rule = readRule(item)
    if (typeof rule === 'string')
      return { ok: false, error: rule }
    rules.push(rule)
  }
  return { ok: true, rules }
}

const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString()
const likeText = (value: string): string => `%${value.toLowerCase().replace(/[\\%_]/g, char => `\\${char}`)}%`

/** An answer somebody gave, as text. Older documents were stored as a string of JSON, which is opened first. */
function answerSql(name: string): { sql: string, params: unknown[] } {
  return IS_POSTGRES
    ? { sql: `((CASE WHEN jsonb_typeof(c.properties) = 'string' THEN CAST(c.properties #>> '{}' AS jsonb) ELSE c.properties END) ->> CAST(? AS TEXT))`, params: [name] }
    : { sql: 'CAST(CASE WHEN json_valid(c.properties) THEN json_extract(c.properties, ?) END AS TEXT)', params: [`$."${name}"`] }
}

/** One rule, as a condition on the contact `c`. */
function ruleSql(teamId: number, rule: SegmentRule): { sql: string, params: unknown[] } {
  const not = rule.operator.startsWith('not_') ? 'NOT ' : ''
  switch (kindOf(rule.field)) {
    case 'audience':
      return { sql: `c.id ${not}IN (SELECT m.contact_id FROM audience_memberships m WHERE m.team_id = ? AND m.audience_id = ? AND m.status = ? AND m.contact_id IS NOT NULL)`, params: [teamId, rule.value, 'active'] }
    case 'added':
      return { sql: `c.created_at ${rule.operator === 'less_than' ? '>=' : '<'} ?`, params: [daysAgo(Number(rule.value))] }
    case 'source':
      return { sql: `${not}(c.source LIKE ?)`, params: [`${SOURCES[String(rule.value)]}%`] }
    case 'email':
      return { sql: `LOWER(COALESCE(c.email, '')) LIKE ? ESCAPE '\\'`, params: [likeText(String(rule.value))] }
    case 'ordered': {
      const since = rule.value === null ? [] : [daysAgo(Number(rule.value))]
      return { sql: `c.id ${not}IN (SELECT e.contact_id FROM commerce_events e WHERE e.team_id = ? AND e.type IN (?, ?) AND e.contact_id IS NOT NULL${since.length ? ' AND e.occurred_at >= ?' : ''})`, params: [teamId, 'order_created', 'order_paid', ...since] }
    }
    case 'campaign': {
      const since = rule.value === null ? [] : [daysAgo(Number(rule.value))]
      return { sql: `c.id ${not}IN (SELECT r.contact_id FROM campaign_recipients r WHERE r.team_id = ? AND r.status IN (?, ?) AND r.contact_id IS NOT NULL${since.length ? ' AND r.updated_at >= ?' : ''})`, params: [teamId, 'sent', 'delivered', ...since] }
    }
    default: {
      const answer = answerSql(ANSWER.exec(rule.field)?.[1] ?? '')
      if (rule.operator === 'equals')
        return { sql: `LOWER(COALESCE(${answer.sql}, '')) = ?`, params: [...answer.params, String(rule.value).toLowerCase()] }
      if (rule.operator === 'contains')
        return { sql: `LOWER(COALESCE(${answer.sql}, '')) LIKE ? ESCAPE '\\'`, params: [...answer.params, likeText(String(rule.value))] }
      return { sql: `COALESCE(${answer.sql}, '') ${rule.operator === 'exists' ? '<>' : '='} ?`, params: [...answer.params, ''] }
    }
  }
}

/** A segment as a condition on the contact `c`. One with no rules is nobody, never everybody. */
export function segmentSql(teamId: number, definition: SegmentDefinition | null): { sql: string, params: unknown[] } {
  if (!definition || definition.rules.length === 0)
    return { sql: '1 = 0', params: [] }
  const parts = definition.rules.map(rule => ruleSql(teamId, rule))
  return { sql: `(${parts.map(part => part.sql).join(definition.match === 'any' ? ' OR ' : ' AND ')})`, params: parts.flatMap(part => part.params) }
}

export interface SegmentPeople { count: number, sample: { id: number, name: string, address: string }[] }

/** How many people are in a segment now, and the first few of them. */
export async function segmentPeople(teamId: number, definition: SegmentDefinition | null, sampleSize = 0): Promise<SegmentPeople> {
  const { sql, params } = segmentSql(teamId, definition)
  const from = `FROM contacts c WHERE c.team_id = ? AND c.status = ? AND ${sql}`
  const values = [teamId, 'active', ...params]
  const [total, people] = await Promise.all([
    sqlRun(`SELECT COUNT(*) AS total ${from}`, values),
    sampleSize > 0 ? sqlRun(`SELECT c.id, c.first_name, c.last_name, c.email, c.phone ${from} ORDER BY c.id DESC LIMIT ?`, [...values, sampleSize]) : [],
  ])
  return {
    count: Number(total[0]?.total ?? 0),
    sample: people.map(row => ({ id: Number(row.id), name: `${row.first_name ?? ''} ${row.last_name ?? ''}`.trim(), address: String(row.email || row.phone || '') })),
  }
}

/** The rules of some segments, in order. One this version cannot read makes its segment nobody rather than wider than it was. */
export async function segmentDefinitions(teamId: number, segmentIds: number[]): Promise<Map<number, SegmentDefinition>> {
  const out = new Map<number, SegmentDefinition>()
  if (segmentIds.length === 0)
    return out
  const marks = segmentIds.map(() => '?').join(', ')
  const [segments, rows] = await Promise.all([
    sqlRun(`SELECT id, match_type FROM segments WHERE team_id = ? AND id IN (${marks})`, [teamId, ...segmentIds]),
    sqlRun(`SELECT segment_id, field, operator, value FROM segment_rules WHERE team_id = ? AND segment_id IN (${marks}) ORDER BY position, id`, [teamId, ...segmentIds]),
  ])
  for (const segment of segments) {
    const id = Number(segment.id)
    const stored = rows.filter(row => Number(row.segment_id) === id).map(row => ({ field: row.field, operator: row.operator, value: ruleValue(row.value) }))
    const read = readRules(stored)
    out.set(id, { match: segment.match_type === 'any' ? 'any' : 'all', rules: read.ok ? read.rules : [] })
  }
  return out
}

/** A rule's value is a JSON scalar, which one database answers parsed and the other as text. */
function ruleValue(value: unknown): unknown {
  if (IS_POSTGRES || typeof value !== 'string')
    return value
  try {
    return JSON.parse(value)
  }
  catch {
    return value
  }
}

export interface SegmentDraft { name: string, description: string | null, match: 'all' | 'any', rules: SegmentRule[] }

/** A whole segment as somebody sent it. */
export async function readSegment(teamId: number, request: Pick<RequestInstance, 'get'>): Promise<{ ok: true, segment: SegmentDraft } | { ok: false, error: string }> {
  const name = String(request.get('name') ?? '').trim()
  const description = String(request.get('description') ?? '').trim()
  if (!name || name.length > 120)
    return { ok: false, error: 'A segment name is between 1 and 120 characters' }
  if (description.length > 500)
    return { ok: false, error: 'A description can be at most 500 characters' }
  const read = await readTeamRules(teamId, request.get('rules'))
  return read.ok ? { ok: true, segment: { name, description: description || null, match: request.get('match_type') === 'any' ? 'any' : 'all', rules: read.rules } } : read
}

/** Rules, with every audience they name checked to be this workspace's. */
export async function readTeamRules(teamId: number, input: unknown): Promise<ReturnType<typeof readRules>> {
  const read = readRules(input)
  if (!read.ok)
    return read
  const audiences = [...new Set(read.rules.filter(rule => rule.field === 'audience').map(rule => Number(rule.value)))]
  if (audiences.length > 0) {
    const found = await sqlRun(`SELECT id FROM audiences WHERE team_id = ? AND id IN (${audiences.map(() => '?').join(', ')})`, [teamId, ...audiences])
    if (found.length !== audiences.length)
      return { ok: false, error: 'A rule is about an audience that is not in this workspace' }
  }
  return read
}

/** Put a segment's rules in place of the ones it had. */
export async function writeRules(run: SqlRun, teamId: number, segmentId: number, rules: SegmentRule[]): Promise<void> {
  const at = new Date().toISOString()
  await run('DELETE FROM segment_rules WHERE team_id = ? AND segment_id = ?', [teamId, segmentId])
  for (const [position, rule] of rules.entries()) {
    await run(
      `INSERT INTO segment_rules (uuid, team_id, segment_id, field, operator, value, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ${JSON_PARAM}, ?, ?, ?)`,
      [randomUUID(), teamId, segmentId, rule.field, rule.operator, JSON.stringify(rule.value), position, at, at],
    )
  }
}

/** The names of the answers contacts have given, for choosing one. */
export async function answerNames(teamId: number): Promise<string[]> {
  const rows = await sqlRun('SELECT schema_document FROM form_definitions WHERE team_id = ?', [teamId])
  const { parseFormSettings } = await import('./formSettings')
  return [...new Set(rows.flatMap(row => parseFormSettings(row.schema_document).extraFields))].sort().slice(0, 100)
}
