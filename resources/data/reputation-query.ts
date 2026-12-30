/**
 * Reading and acting on reputation data through the application's own API.
 *
 * The backend here was already complete: connectors for Google Business and
 * Yelp, jobs that poll profiles and evaluate alert rules, and four write
 * actions in `routes/api.ts`. The page in front of it was the `reputation`
 * area of `WorkspaceSurface`, a set of literals. This module is the requests
 * the real page makes:
 *
 *   GET  /api/v1/monitored-profiles            list (useApi, read-only)
 *   POST /api/v1/monitored-profiles            CreateMonitoredProfileAction
 *   GET  /api/v1/reputation-mentions           list (useApi, read-only)
 *   POST /api/v1/reputation-mentions/{id}/triage    TriageMentionAction
 *   GET  /api/v1/reputation-alerts             list (useApi, read-only)
 *   POST /api/v1/reputation-alerts/{id}/decision    AcknowledgeAlertAction
 *   PATCH, DELETE /api/v1/monitored-profiles/{id}   Update, DeleteMonitoredProfileAction
 *   GET  /api/v1/reputation-alert-rules        list (useApi, read-only)
 *   POST /api/v1/reputation-alert-rules        UpsertAlertRuleAction, by name
 *
 * Every route sits behind `auth` and `team`. The write actions also check the
 * member's role, so a 403 on a write is a role answer and is worded as one.
 */
import { formatSeen } from './contacts-query'
import { GOOGLE_REVIEWS } from './google-reviews'
import { formatCount } from './workspace-summary'
import { titleCase } from './wording'

export const PROFILES_ENDPOINT = '/api/v1/monitored-profiles'
export const MENTIONS_ENDPOINT = '/api/v1/reputation-mentions'
export const ALERTS_ENDPOINT = '/api/v1/reputation-alerts'
export const RULES_ENDPOINT = '/api/v1/reputation-alert-rules'
export const GOOGLE_LOCATIONS_ENDPOINT = '/api/v1/integrations/google/locations'

export const MENTIONS_PER_PAGE = 25

/**
 * The platforms a profile can be added for.
 *
 * Not the ten the model's enum lists. `CreateMonitoredProfileAction` refuses a
 * platform that `supportedPlatforms()` leaves out, and these are exactly the
 * ones it keeps. Offering the others would be a form whose most likely outcome
 * is a 422.
 */
export const CONNECTOR_PLATFORMS = ([
  { value: 'google_business', label: 'Google Business' },
  { value: 'yelp', label: 'Yelp' },
] as const).filter(item => item.value !== 'google_business' || GOOGLE_REVIEWS)

const PLATFORM_LABELS: Record<string, string> = {
  google_business: 'Google Business',
  yelp: 'Yelp',
  facebook: 'Facebook',
  instagram: 'Instagram',
  x: 'X',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  trustpilot: 'Trustpilot',
  reddit: 'Reddit',
}

/** The words for a platform, falling back to the raw value rather than hiding it. */
export function platformLabel(platform?: string | null): string {
  const raw = String(platform ?? '').trim()
  return PLATFORM_LABELS[raw] || (raw ? titleCase(raw) : 'Unknown')
}

/** The sentiments a mention can carry, as the model's enum declares them. */
export const MENTION_SENTIMENTS = [
  { value: 'negative', label: 'Negative' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'positive', label: 'Positive' },
  { value: 'unknown', label: 'Not scored' },
] as const

export function sentimentLabel(sentiment?: string | null): string {
  const known = MENTION_SENTIMENTS.find(item => item.value === sentiment)
  return known ? known.label : (sentiment ? titleCase(String(sentiment)) : 'Not scored')
}

const PROFILE_STATUS_LABELS: Record<string, string> = {
  active: 'Monitoring',
  paused: 'Paused',
  unconfigured: 'Not connected',
  error: 'Stopped',
}

export function profileStatusLabel(status?: string | null): string {
  const raw = String(status ?? '')
  return PROFILE_STATUS_LABELS[raw] || (raw ? titleCase(raw) : 'Unknown')
}

const METRIC_LABELS: Record<string, string> = {
  negative_mention_count: 'Negative mentions',
  mention_volume: 'Mention volume',
  average_rating: 'Average rating',
  average_sentiment: 'Average sentiment',
  unanswered_negative_count: 'Unanswered negative mentions',
}

export function metricLabel(metric?: string | null): string {
  const raw = String(metric ?? '')
  return METRIC_LABELS[raw] || (raw ? titleCase(raw) : 'Unknown metric')
}

/** Profiles by name. A workspace monitors a handful, so one page holds them. */
export function profilesUrl(): string {
  const params = new URLSearchParams()
  params.set('per_page', '100')
  params.set('sort', 'display_name')
  return `${PROFILES_ENDPOINT}?${params.toString()}`
}

/**
 * Mentions, newest first.
 *
 * `-id` breaks ties: a single sync writes many mentions, and reviews imported
 * together can share a posted time, which is the tie that let a row appear on
 * two pages of the contacts list. Sentiment is an equality filter because it
 * is a column; an empty one is left out rather than sent blank.
 */
export function mentionsUrl(query: { page?: number, perPage?: number, sentiment?: string } = {}): string {
  const params = new URLSearchParams()
  const page = Math.max(1, Math.trunc(query.page ?? 1))
  if (page > 1)
    params.set('page', String(page))
  params.set('per_page', String(Math.max(1, Math.trunc(query.perPage ?? MENTIONS_PER_PAGE))))
  if (query.sentiment)
    params.set('sentiment', query.sentiment)
  params.set('sort', '-posted_at,-id')
  return `${MENTIONS_ENDPOINT}?${params.toString()}`
}

/** Alerts, newest first. Resolved ones stay listed, as the record of what fired. */
export function alertsUrl(): string {
  const params = new URLSearchParams()
  params.set('per_page', '25')
  params.set('sort', '-created_at,-id')
  return `${ALERTS_ENDPOINT}?${params.toString()}`
}

export function triageUrl(id: number): string {
  return `${MENTIONS_ENDPOINT}/${Math.trunc(Number(id))}/triage`
}

export function replyUrl(id: number): string {
  return `${MENTIONS_ENDPOINT}/${Math.trunc(Number(id))}/reply`
}

export function decisionUrl(id: number): string {
  return `${ALERTS_ENDPOINT}/${Math.trunc(Number(id))}/decision`
}

export interface GoogleLocationOption {
  resourceName: string
  title: string
  address: string
  placeId: string | null
  mapsUri: string | null
}

export interface ProfileRow {
  id: number
  platform?: string | null
  display_name?: string | null
  handle?: string | null
  location_label?: string | null
  status?: string | null
  last_polled_at?: string | null
  last_error?: string | null
}

export interface ProfileView {
  id: number
  name: string
  platformLabel: string
  /** Where it is or what it is called there, when the row says. */
  detail: string
  statusLabel: string
  lastPolledLabel: string
  /** Why it is not being checked, or why the last check failed. */
  error: string
  /** What its button does next: pause a running profile, or check any other again. */
  next: 'paused' | 'active'
  nextLabel: string
}

export function toProfileView(row: ProfileRow, locale?: string): ProfileView {
  return {
    id: row.id,
    name: (row.display_name || '').trim() || `Profile ${row.id}`,
    platformLabel: platformLabel(row.platform),
    detail: (row.location_label || row.handle || '').trim(),
    // Running and never checked yet is waiting, not monitoring.
    statusLabel: row.status === 'active' && !row.last_polled_at ? 'Waiting for first sync' : profileStatusLabel(row.status),
    lastPolledLabel: formatSeen(row.last_polled_at, locale),
    error: row.status === 'paused' ? '' : (row.last_error || '').trim(),
    next: row.status === 'active' ? 'paused' : 'active',
    nextLabel: row.status === 'active' ? 'Pause' : row.status === 'paused' ? 'Resume' : 'Check again',
  }
}

export function toProfileViews(body: { data?: ProfileRow[] } | null | undefined, locale?: string): ProfileView[] {
  return (body?.data ?? []).map(row => toProfileView(row, locale))
}

export interface MentionRow {
  id: number
  platform?: string | null
  kind?: string | null
  author_name?: string | null
  author_handle?: string | null
  body?: string | null
  rating?: number | null
  sentiment?: string | null
  status?: string | null
  posted_at?: string | null
  raw?: string | Record<string, unknown> | null
}

export interface MentionView {
  id: number
  platform: string
  author: string
  platformLabel: string
  kindLabel: string
  body: string
  /** "2 of 5", or empty for a mention that carries no rating. */
  ratingLabel: string
  sentimentLabel: string
  status: string
  statusLabel: string
  postedLabel: string
  /** The owner's reply on Google Business Profile, when one exists. */
  replyText: string
  /** True when the mention comes from Google Business and can accept an owner reply. */
  canReply: boolean
}

const MENTION_STATUS_LABELS: Record<string, string> = {
  new: 'New',
  triaged: 'Triaged',
  responded: 'Responded',
  ignored: 'Ignored',
}

function extractOwnerReply(raw: unknown): string {
  let parsed: Record<string, unknown> | null = null
  if (typeof raw === 'string') {
    try {
      const candidate = JSON.parse(raw)
      if (candidate && typeof candidate === 'object')
        parsed = candidate as Record<string, unknown>
    }
    catch {
      return ''
    }
  }
  else if (raw && typeof raw === 'object') {
    parsed = raw as Record<string, unknown>
  }
  const reply = parsed?.reviewReply as { comment?: unknown } | undefined
  return typeof reply?.comment === 'string' ? reply.comment.trim() : ''
}

/**
 * Normalize one mention.
 *
 * `raw`, the provider's original payload, is never copied into the view, and
 * neither is the sentiment score: the page shows the classification the
 * pipeline settled on, not a number that invites reading 12 as worse than 9.
 */
export function toMentionView(row: MentionRow, locale?: string): MentionView {
  const rating = Number(row.rating)
  const status = String(row.status || 'new')
  const platform = String(row.platform || '')
  return {
    id: row.id,
    platform,
    author: (row.author_name || row.author_handle || '').trim() || 'Unknown author',
    platformLabel: platformLabel(row.platform),
    kindLabel: titleCase(String(row.kind || 'mention')),
    body: (row.body || '').trim(),
    ratingLabel: Number.isFinite(rating) && rating >= 1 ? `${formatCount(rating, locale)} of 5` : '',
    sentimentLabel: sentimentLabel(row.sentiment),
    status,
    statusLabel: MENTION_STATUS_LABELS[status] || titleCase(status),
    postedLabel: formatSeen(row.posted_at, locale),
    replyText: extractOwnerReply(row.raw),
    canReply: platform === 'google_business',
  }
}

export function replyDraftError(comment: string): string {
  const trimmed = comment.trim()
  if (!trimmed)
    return 'Write a reply before posting.'
  if (trimmed.length > 4096)
    return 'A Google review reply can be at most 4096 characters.'
  return ''
}

export function toMentionViews(body: { data?: MentionRow[] } | null | undefined, locale?: string): MentionView[] {
  return (body?.data ?? []).map(row => toMentionView(row, locale))
}

export interface AlertRow {
  id: number
  metric?: string | null
  severity?: string | null
  observed_value?: number | string | null
  threshold_value?: number | string | null
  sample_size?: number | null
  status?: string | null
  created_at?: string | null
}

export interface AlertView {
  id: number
  title: string
  detail: string
  severityLabel: string
  status: string
  statusLabel: string
  raisedLabel: string
}

/** A decimal as written, without trailing zeros: 4.20 reads 4.2 and 3.00 reads 3. */
function plainNumber(value: unknown): string {
  const number = Number(value)
  return Number.isFinite(number) ? String(Number(number.toFixed(2))) : '0'
}

export function toAlertView(row: AlertRow, locale?: string): AlertView {
  const status = String(row.status || 'open')
  const sample = Math.max(0, Math.trunc(Number(row.sample_size) || 0))
  return {
    id: row.id,
    title: metricLabel(row.metric),
    detail: `Observed ${plainNumber(row.observed_value)} against a threshold of ${plainNumber(row.threshold_value)}, across ${formatCount(sample, locale)} ${sample === 1 ? 'mention' : 'mentions'}.`,
    severityLabel: titleCase(String(row.severity || 'warning')),
    status,
    statusLabel: titleCase(status),
    raisedLabel: formatSeen(row.created_at, locale),
  }
}

export function toAlertViews(body: { data?: AlertRow[] } | null | undefined, locale?: string): AlertView[] {
  return (body?.data ?? []).map(row => toAlertView(row, locale))
}

/** What the add-profile form holds. */
export interface ProfileDraft {
  platform?: string
  displayName?: string
  externalId?: string
}

/** Why a draft cannot be saved, against the limits the action enforces. */
export function profileDraftError(draft: ProfileDraft): string {
  const name = (draft.displayName ?? '').trim()
  const externalId = (draft.externalId ?? '').trim()
  if (!name)
    return 'A profile needs a name.'
  if (name.length > 160)
    return 'A profile name can be at most 160 characters.'
  if (!externalId)
    return 'A profile needs the identifier the platform knows it by.'
  if (externalId.length > 255)
    return 'A platform identifier can be at most 255 characters.'
  return ''
}

/**
 * The request body for a new profile.
 *
 * camelCase, unlike the generated endpoints: this goes to a hand-written
 * action that reads `externalId` and `displayName` by those names. A platform
 * without a connector falls back to the first that has one.
 */
export function profilePayload(draft: ProfileDraft): { platform: string, displayName: string, externalId: string } {
  const platform = CONNECTOR_PLATFORMS.some(item => item.value === draft.platform) ? String(draft.platform) : CONNECTOR_PLATFORMS[0]!.value
  return {
    platform,
    displayName: (draft.displayName ?? '').trim(),
    externalId: (draft.externalId ?? '').trim(),
  }
}

/** What to tell someone when a listing failed. */
export function listErrorMessage(status: number): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to see reputation monitoring.'
  if (status === 403)
    return 'This account is not an active member of a workspace, so it has no monitoring to show.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  if (status >= 500)
    return 'Reputation monitoring could not be loaded because the API is not answering.'
  return `Reputation monitoring could not be loaded (${status}).`
}

/** What to tell someone when adding a profile failed. */
export function profileSaveErrorMessage(status: number): string {
  if (status === 409)
    return 'This profile is already monitored in this workspace.'
  if (status === 403)
    return 'Adding a profile needs an admin or owner role in this workspace.'
  if (status === 422)
    return 'That profile was rejected. Check the platform and its identifier.'
  if (status === 429)
    return 'Too many profiles added just now. Wait a moment and try again.'
  if (status === 401)
    return 'Your session has ended. Sign in again to add this profile.'
  return `The profile could not be added (${status}).`
}

/** What to tell someone when a triage or an alert decision failed. */
export function actionErrorMessage(status: number): string {
  if (status === 409)
    return 'That was already done, probably by someone else. The list has been refreshed.'
  if (status === 404)
    return 'That item no longer exists. The list has been refreshed.'
  if (status === 403)
    return 'Your role in this workspace does not allow that.'
  if (status === 429)
    return 'Too many actions just now. Wait a moment and try again.'
  if (status === 401)
    return 'Your session has ended. Sign in again to continue.'
  return `That could not be saved (${status}).`
}

export function profileUrl(id: number): string {
  return `${PROFILES_ENDPOINT}/${Math.trunc(Number(id))}`
}

/** Rules by name, which is unique in a workspace and is what saving goes by. */
export function rulesUrl(): string {
  return `${RULES_ENDPOINT}?${new URLSearchParams({ per_page: '100', sort: 'name' }).toString()}`
}

export const RULE_METRICS = [
  { value: 'negative_mention_count', label: 'Negative mentions' },
  { value: 'unanswered_negative_count', label: 'Unanswered negative mentions' },
  { value: 'mention_volume', label: 'All mentions' },
  { value: 'average_rating', label: 'Average rating' },
] as const

export const RULE_WINDOWS = [
  { value: '60', label: 'the last hour' },
  { value: '1440', label: 'the last day' },
  { value: '10080', label: 'the last 7 days' },
  { value: '43200', label: 'the last 30 days' },
] as const

export const RULE_SEVERITIES = [
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warning' },
  { value: 'critical', label: 'Critical' },
] as const

export interface RuleRow {
  id: number
  name?: string | null
  metric?: string | null
  comparator?: string | null
  threshold?: number | string | null
  window_minutes?: number | null
  minimum_sample_size?: number | null
  cooldown_minutes?: number | null
  platforms?: unknown
  channels?: unknown
  severity?: string | null
  status?: string | null
}

export interface RuleView {
  id: number
  name: string
  detail: string
  paused: boolean
  row: RuleRow
}

function windowLabel(minutes: unknown): string {
  const value = Math.max(1, Math.trunc(Number(minutes) || 1440))
  const known = RULE_WINDOWS.find(item => item.value === String(value))
  if (known)
    return known.label
  return value % 60 === 0 ? `the last ${value / 60} hours` : `the last ${value} minutes`
}

/** A JSON list, which arrives as text from one database and as a list from the other. */
function listOf(value: unknown): string[] {
  let list = value
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value)
    }
    catch {
      return []
    }
  }
  return Array.isArray(list) ? list.map(String) : []
}

export function toRuleViews(body: { data?: RuleRow[] } | null | undefined): RuleView[] {
  return (body?.data ?? []).map(row => ({
    id: row.id,
    name: (row.name || '').trim() || `Rule ${row.id}`,
    detail: `${metricLabel(row.metric)} ${row.comparator === 'lte' ? 'at or below' : 'at or above'} ${plainNumber(row.threshold)} over ${windowLabel(row.window_minutes)}. ${titleCase(String(row.severity || 'warning'))}${listOf(row.channels).includes('email') ? ', emailed to owners and admins' : ', shown here only'}.`,
    paused: row.status === 'paused',
    row,
  }))
}

export interface RuleDraft {
  name?: string
  metric?: string
  threshold?: string | number
  window?: string
  severity?: string
  email?: boolean
}

export function ruleDraftError(draft: RuleDraft, existing: string[] = []): string {
  const name = (draft.name ?? '').trim()
  if (!name)
    return 'A rule needs a name.'
  if (name.length > 120)
    return 'A rule name can be at most 120 characters.'
  // Saving goes by name, so this would quietly overwrite the other rule.
  if (existing.some(item => item.toLowerCase() === name.toLowerCase()))
    return 'Another rule already has that name.'
  const threshold = Number(draft.threshold)
  if (String(draft.threshold ?? '').trim() === '' || !Number.isFinite(threshold))
    return 'Say what number should raise the alert.'
  if (draft.metric === 'average_rating')
    return threshold >= 1 && threshold <= 5 ? '' : 'An average rating is between 1 and 5.'
  return Number.isInteger(threshold) && threshold >= 1 ? '' : 'A count has to be a whole number, 1 or more.'
}

/** A rating alerts when it falls to the number; a count when it climbs to it. */
export function rulePayload(draft: RuleDraft): Record<string, unknown> {
  return {
    name: (draft.name ?? '').trim(),
    metric: draft.metric,
    comparator: draft.metric === 'average_rating' ? 'lte' : 'gte',
    threshold: Number(draft.threshold),
    windowMinutes: Number(draft.window) || 1440,
    severity: draft.severity || 'warning',
    channels: draft.email === false ? ['database'] : ['database', 'email'],
    status: 'active',
  }
}

/** The same rule with its status turned over. Saving replaces every field, so every field is sent. */
export function ruleTogglePayload(row: RuleRow): Record<string, unknown> {
  return {
    name: row.name,
    metric: row.metric,
    comparator: row.comparator,
    threshold: Number(row.threshold),
    windowMinutes: Number(row.window_minutes),
    minimumSampleSize: Number(row.minimum_sample_size) || 1,
    cooldownMinutes: Number(row.cooldown_minutes) || 360,
    platforms: listOf(row.platforms),
    channels: listOf(row.channels).filter(channel => channel === 'database' || channel === 'email'),
    severity: row.severity,
    status: row.status === 'paused' ? 'active' : 'paused',
  }
}
