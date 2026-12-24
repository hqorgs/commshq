/** Segments as the page shows and writes them. */
import type { SegmentRule } from '../../resources/data/segments-query'
import { describe, expect, test } from 'bun:test'
import { readRules, SEGMENT_DAYS_MAX as SERVER_DAYS_MAX, SEGMENT_RULES_MAX as SERVER_RULES_MAX } from '../../app/Support/segments'
import {
  comparisonsFor,
  EMPTY_SEGMENT,
  fromRuleDraft,
  listErrorMessage,
  newRule,
  RULE_KINDS,
  RULE_SOURCES,
  ruleText,
  saveErrorMessage,
  SEGMENT_DAYS_MAX,
  SEGMENT_NAME_MAX,
  SEGMENT_RULES_MAX,
  segmentChanged,
  segmentError,
  segmentPayload,
  segmentsUrl,
  segmentUrl,
  toRuleDraft,
  toSegmentOptions,
  toSegmentPreview,
  toSegmentView,
  toSegmentViews,
  valueKind,
} from '../../resources/data/segments-query'

const AUDIENCES = [{ id: 3, name: 'VIP' }]
const VALUES: Record<string, string[]> = { audience: ['3'], source: RULE_SOURCES.map(item => item.value), days: ['30'], text: ['ada'], none: [''] }

/** Every rule the form can make. */
const everyRule: SegmentRule[] = RULE_KINDS.flatMap(kind => comparisonsFor(kind.value).flatMap((item) => {
  const draft = { kind: kind.value, operator: item.value, answer: 'company' }
  return VALUES[valueKind(draft)]!.map(value => fromRuleDraft({ ...draft, value }).rule!)
}))

describe('rules', () => {
  test('everything the form can make is a rule the server takes, unchanged', () => {
    expect(everyRule.length).toBeGreaterThan(15)
    for (const rule of everyRule)
      expect(readRules([rule])).toEqual({ ok: true, rules: [rule] })
    expect([SEGMENT_DAYS_MAX, SEGMENT_RULES_MAX]).toEqual([SERVER_DAYS_MAX, SERVER_RULES_MAX])
  })

  test('each opens in the form as it was saved', () => {
    for (const rule of everyRule)
      expect(fromRuleDraft(toRuleDraft(rule)).rule).toEqual(rule)
  })

  test('each reads as a sentence of its own', () => {
    const sentences = everyRule.map(rule => ruleText(rule, AUDIENCES))
    expect(new Set(sentences).size).toBe(everyRule.length)
    expect(sentences).toContain('Is not in VIP')
    expect(sentences).toContain('Was added more than 30 days ago')
    expect(sentences).toContain('Did not come from an import')
    expect(sentences).toContain('Answer to "company" contains "ada"')
    expect(ruleText({ field: 'ordered', operator: 'exists', value: 1 })).toBe('Has ordered in the last 1 day')
    expect(ruleText({ field: 'ordered', operator: 'not_exists', value: null })).toBe('Has never ordered')
    expect(ruleText({ field: 'campaign', operator: 'not_exists', value: null })).toBe('Was never sent a campaign')
    expect(ruleText({ field: 'audience', operator: 'equals', value: 9 }, AUDIENCES)).toBe('Is in audience 9')
  })

  test('an unfinished one says what is missing', () => {
    const cases: Array<[object, string]> = [
      [{}, 'Choose an audience'],
      [newRule('added'), 'whole number of days'],
      [{ ...newRule('added'), value: '1.5' }, 'whole number of days'],
      [{ ...newRule('ordered'), value: '0' }, 'whole number of days'],
      [newRule('source'), 'where they came from'],
      [newRule('email'), 'what to look for'],
      [newRule('answer'), 'which answer'],
      [{ kind: 'email', operator: 'equals' }, 'how the rule compares'],
    ]
    for (const [change, words] of cases)
      expect(fromRuleDraft({ ...newRule(), ...change }).error).toContain(words)
    expect(fromRuleDraft(newRule('ordered')).rule).toEqual({ field: 'ordered', operator: 'exists', value: null })
  })
})

describe('a segment on the list', () => {
  const rules = [{ field: 'audience', operator: 'equals', value: 3 }, { field: 'added', operator: 'less_than', value: 30 }]

  test('it shows its rules and how many people match', () => {
    const view = toSegmentView({ id: 1, name: ' New VIPs ', match_type: 'any', rules, people: 1824 }, AUDIENCES, 'en-US')
    expect(view).toMatchObject({ name: 'New VIPs', matchLabel: 'Everyone who matches any of these', peopleLabel: '1,824 people' })
    expect(view.rules.map(rule => rule.text)).toEqual(['Is in VIP', 'Was added in the last 30 days'])
    expect(toSegmentView({ id: 1, rules: rules.slice(0, 1), people: 1 }).peopleLabel).toBe('1 person')
    expect(toSegmentView({ id: 4 })).toMatchObject({ name: 'Segment 4', matchLabel: 'No rules yet, so nobody is in it', peopleLabel: '0 people' })
    expect(toSegmentViews(null)).toEqual([])
  })

  test('a campaign can choose it', () => {
    expect(toSegmentOptions({ data: [{ id: 2, name: '' }] })).toEqual([{ id: 2, name: 'Segment 2', segment: true }])
  })
})

describe('saving one', () => {
  const form = { name: ' VIPs ', description: ' ', matchType: 'most', rules: [{ field: 'audience', operator: 'equals', value: 3 }] }

  test('it needs a name and a rule', () => {
    expect(segmentError(EMPTY_SEGMENT)).toContain('needs a name')
    expect(segmentError({ ...form, name: 'x'.repeat(SEGMENT_NAME_MAX + 1) })).toContain(String(SEGMENT_NAME_MAX))
    expect(segmentError({ ...form, rules: [] })).toContain('at least one rule')
    expect(segmentError(form)).toBe('')
  })

  test('it is sent whole, trimmed', () => {
    expect(segmentPayload(form)).toEqual({ name: 'VIPs', description: null, match_type: 'all', rules: form.rules })
    expect(segmentUrl(7)).toBe('/api/v1/segments/7')
    expect(segmentsUrl({ page: 3 })).toBe('/api/v1/segments?page=3&per_page=25')
  })

  test('only a real change counts as one', () => {
    expect(segmentChanged({ ...form, name: 'VIPs' }, form)).toBe(false)
    expect(segmentChanged({ ...form, rules: [] }, form)).toBe(true)
  })
})

describe('what the page says', () => {
  test('who the rules find', () => {
    expect(toSegmentPreview({ data: { count: 40, sample: [{ name: 'Ada', address: 'a@x.com' }, { name: '', address: 'b@x.com' }] } }, 'en-US')).toEqual({ count: '40 people', names: 'Newest: Ada, b@x.com' })
    expect(toSegmentPreview({ data: { count: 1, sample: [{ name: 'Ada' }] } }).names).toBe('They are: Ada')
    expect(toSegmentPreview({ data: { count: 0, sample: [] } })).toEqual({ count: '0 people', names: '' })
  })

  test('why something failed, in the server\'s words when it gave some', () => {
    expect(saveErrorMessage(409, 'The campaign "News" is for this segment')).toBe('The campaign "News" is for this segment.')
    expect(saveErrorMessage(500, 'SQLITE_ERROR')).toBe('That could not be done (500).')
    expect(saveErrorMessage(401, 'x')).toContain('Sign in again')
    expect(listErrorMessage(403)).toContain('not an active member')
    expect(listErrorMessage(418)).toContain('418')
  })
})
