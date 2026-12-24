/**
 * Reading, creating and sending campaigns through the application's own API.
 *
 * `POST /api/v1/campaigns/{id}/dispatch` starts the `DispatchCampaign` job,
 * which writes down who the campaign goes to and checks consent and
 * suppression per recipient before anything leaves. Pausing, cancelling and
 * retrying are actions beside it: `status` cannot be written directly.
 *
 * Listing and creating are generated from `app/Models/Campaign.ts`, which
 * keeps the framework model's `/api/campaigns`. Changing and deleting one are
 * the app's own, at the same address, and only for a campaign nobody has been
 * sent.
 *
 * ## What the page does not show
 *
 * No open, click or conversion rate. The columns exist on the row, but nothing
 * measures them, and showing them would show zeroes that read as results. How
 * many it goes to and how many have gone are the sender's own counts.
 *
 * ## Times
 *
 * A time is typed and shown in the timezone of the device it is on, which the
 * form names beside the field, and stored as the moment it stands for.
 */
import { formatSeen } from './contacts-query'
import { SENDERS_ENDPOINT, SENDERS_PER_PAGE } from './sending-query'

export const CAMPAIGNS_ENDPOINT = '/api/campaigns'
export const CAMPAIGN_DISPATCH_PREFIX = '/api/v1/campaigns'
export const AUDIENCES_ENDPOINT = '/api/v1/audiences'
export const CAMPAIGNS_PER_PAGE = 25
/** One request's worth of audiences for the picker. */
export const AUDIENCES_PER_PAGE = 100

/** The limits the model's own validation declares. */
export const CAMPAIGN_NAME_MIN = 3
export const CAMPAIGN_NAME_MAX = 255
export const CAMPAIGN_SUBJECT_MAX = 255

/**
 * The two channels the dispatch job delivers. The model also allows `push`,
 * `social` and `multi-channel`, but the job treats anything that is not `sms`
 * as email, so offering them would create a campaign that sends as something
 * other than what it says.
 */
export const CAMPAIGN_CHANNELS = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
] as const

export const CAMPAIGN_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'sending', label: 'Sending' },
  { value: 'sent', label: 'Sent' },
  { value: 'paused', label: 'Paused' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'failed', label: 'Failed' },
] as const

/** The statuses a send is offered from. A scheduled campaign goes by itself. */
export const DISPATCHABLE_STATUSES = ['draft', 'paused'] as const
/** A send in flight or waiting can be held; the job stops between recipients. */
export const PAUSABLE_STATUSES = ['scheduled', 'sending'] as const
/** A finished campaign can be offered again to the people it did not reach. */
export const RETRYABLE_STATUSES = ['sent', 'failed'] as const
/** Anything not already finished can be called off. */
export const CANCELLABLE_STATUSES = ['draft', 'scheduled', 'sending', 'paused'] as const

export const EVERY_CONTACT_LABEL = 'Every active contact'
export const NO_SENDER_LABEL = 'Nobody yet. Choose a sender before you send it'

function titleCase(value: string): string {
  const spaced = value.replace(/[_-]+/g, ' ').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

export function channelLabel(type?: string | null): string {
  const known = CAMPAIGN_CHANNELS.find(item => item.value === type)
  return known ? known.label : (type ? titleCase(String(type)) : 'Unknown')
}

export function statusLabel(status?: string | null): string {
  const known = CAMPAIGN_STATUSES.find(item => item.value === status)
  return known ? known.label : (status ? titleCase(String(status)) : 'Unknown')
}

/**
 * Build the listing URL.
 *
 * Newest first, then by id. Campaign names are not unique, and two created
 * in the same instant must still land on one page each.
 */
export function campaignsUrl(query: { page?: number, perPage?: number, status?: string } = {}): string {
  const params = new URLSearchParams()
  const page = Math.max(1, Math.trunc(query.page ?? 1))
  if (page > 1)
    params.set('page', String(page))
  params.set('per_page', String(Math.max(1, Math.trunc(query.perPage ?? CAMPAIGNS_PER_PAGE))))
  if (query.status)
    params.set('status', query.status)
  params.set('sort', '-created_at,-id')
  return `${CAMPAIGNS_ENDPOINT}?${params.toString()}`
}

export function campaignUrl(id: number): string {
  return `${CAMPAIGNS_ENDPOINT}/${Math.trunc(Number(id))}`
}

/** What can be done to a campaign. Its status changes only through these, never by writing the field. */
export type CampaignAction = 'dispatch' | 'pause' | 'cancel' | 'retry'

export function campaignActionUrl(id: number, action: CampaignAction): string {
  return `${CAMPAIGN_DISPATCH_PREFIX}/${Math.trunc(Number(id))}/${action}`
}

/** Where a message is rendered as its reader will get it, saved or not. */
export const CAMPAIGN_PREVIEW_ENDPOINT = `${CAMPAIGN_DISPATCH_PREFIX}/preview`

/** Emails a saved campaign to whoever asks. */
export function campaignTestUrl(id: number): string {
  return `${CAMPAIGN_DISPATCH_PREFIX}/${Math.trunc(Number(id))}/test`
}

export function audiencesUrl(): string {
  const params = new URLSearchParams()
  params.set('per_page', String(AUDIENCES_PER_PAGE))
  params.set('sort', 'name,id')
  return `${AUDIENCES_ENDPOINT}?${params.toString()}`
}

/**
 * The senders an email campaign may come from: verified email senders only.
 *
 * The filter is a convenience, not the guard. The send job checks the From
 * domain against the team's verified sending domains for every delivery, so
 * an address written into a campaign some other way still cannot go out
 * from a domain nobody proved.
 */
export function verifiedSendersUrl(): string {
  const params = new URLSearchParams()
  params.set('per_page', String(SENDERS_PER_PAGE))
  params.set('channel', 'email')
  params.set('status', 'verified')
  params.set('sort', 'name,id')
  return `${SENDERS_ENDPOINT}?${params.toString()}`
}

export interface SenderOptionRow {
  id: number
  name?: string | null
  address?: string | null
  reply_to?: string | null
  status?: string | null
}

export interface SenderOption {
  id: number
  name: string
  address: string
  replyTo: string
  /** "Name <address>", the way a From line reads. */
  label: string
}

function fromLine(name: string, address: string): string {
  return name && name !== address ? `${name} <${address}>` : address
}

/**
 * Picker options from the senders list.
 *
 * Filtered again here to verified rows with an address, so the picker stays
 * right even if the endpoint ignored the status filter.
 */
export function toSenderOptions(body: { data?: SenderOptionRow[] } | null | undefined): SenderOption[] {
  return (body?.data ?? [])
    .filter(row => row.status === 'verified' && (row.address || '').trim())
    .map((row) => {
      const address = String(row.address).trim()
      const name = (row.name || '').trim() || address
      return { id: Number(row.id), name, address, replyTo: (row.reply_to || '').trim(), label: fromLine(name, address) }
    })
}

/**
 * The audience a campaign is for, from `segment_definition.audienceId`.
 *
 * The same reading `DispatchCampaignAction` does: a positive integer id, and
 * anything else means no audience, which the action sends to every active
 * contact. The two must agree, or the page would name one audience while the
 * send went to another.
 */
export function audienceIdOf(segmentDefinition: unknown): number | undefined {
  return targetOf(segmentDefinition, 'audienceId')
}

/** The segment it is for instead, read the same way. */
export function segmentIdOf(segmentDefinition: unknown): number | undefined {
  return targetOf(segmentDefinition, 'segmentId')
}

function targetOf(segmentDefinition: unknown, key: 'audienceId' | 'segmentId'): number | undefined {
  try {
    const doc = typeof segmentDefinition === 'string' ? JSON.parse(segmentDefinition) : segmentDefinition
    const id = Number((doc as Record<string, unknown> | null)?.[key])
    return Number.isInteger(id) && id > 0 ? id : undefined
  }
  catch {
    return undefined
  }
}

export interface AudienceRow {
  id: number
  name?: string | null
}

export interface AudienceOption {
  id: number
  name: string
  /** A segment rather than an audience. The two are numbered separately. */
  segment?: boolean
}

export function toAudienceOptions(body: { data?: AudienceRow[] } | null | undefined): AudienceOption[] {
  return (body?.data ?? []).map(row => ({ id: Number(row.id), name: (row.name || '').trim() || `Audience ${row.id}` }))
}

export interface CampaignRow {
  id: number
  name?: string | null
  type?: string | null
  status?: string | null
  status_reason?: string | null
  audience_size?: number | null
  sent_count?: number | null
  subject?: string | null
  text?: string | null
  template?: string | null
  segment_definition?: unknown
  from_name?: string | null
  from_address?: string | null
  reply_to?: string | null
  scheduled_at?: string | null
  /** When its recipients were written down: from then on it cannot be changed. */
  snapshot_at?: string | null
  sent_at?: string | null
  updated_at?: string | null
}

export interface CampaignView {
  id: number
  name: string
  channelLabel: string
  status: string
  statusLabel: string
  /** Why it is paused, waiting or failed, or what went wrong with some of it. */
  reason: string
  /** The subject for email, the opening of the message for SMS. */
  summary: string
  audienceLabel: string
  /** Who an email comes from. Empty for SMS, which has no From line here. */
  fromLabel: string
  whenLabel: string
  /** How far a send has got. Empty before it starts. */
  progressLabel: string
  canSend: boolean
  /** The words on the send button, its question and its answer: sending, scheduling or going on. */
  sendLabel: string
  sendQuestion: string
  sendAnswer: string
  canPause: boolean
  canCancel: boolean
  canRetry: boolean
  /** Nobody has been sent it, so its words can still change. */
  canEdit: boolean
  canDelete: boolean
  canTest: boolean
  /** What the form holds when this campaign is opened in it. */
  draft: CampaignForm
}

/** A campaign as the form edits it. */
export interface CampaignForm {
  name: string
  channel: string
  subject: string
  text: string
  audienceId: number
  segmentId: number
  /** The sender on the campaign, kept even when it is no longer one of the choices. */
  sender: { name: string, address: string, replyTo: string } | null
  /** `YYYY-MM-DDTHH:mm` on this device's clock, or '' to send when Send is pressed. */
  sendAt: string
  /** Written as HTML through the API, which this form does not show. */
  hasTemplate: boolean
}

export const EMPTY_FORM: CampaignForm = { name: '', channel: 'email', subject: '', text: '', audienceId: 0, segmentId: 0, sender: null, sendAt: '', hasTemplate: false }

/** A stored moment as a `datetime-local` field holds it, on this device's clock. */
export function toLocalInput(value?: string | null): string {
  const at = value ? new Date(value) : null
  if (!at || Number.isNaN(at.getTime()))
    return ''
  const two = (part: number) => String(part).padStart(2, '0')
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}T${two(at.getHours())}:${two(at.getMinutes())}`
}

/** The moment a `datetime-local` value stands for on this device's clock, or null. */
export function fromLocalInput(value?: string | null): string | null {
  const at = value ? new Date(value) : null
  return at && !Number.isNaN(at.getTime()) ? at.toISOString() : null
}

/** A date with its time: a scheduled send is about the hour. */
export function formatMoment(value?: string | null, locale?: string): string {
  const at = value ? new Date(value) : null
  if (!at || Number.isNaN(at.getTime()))
    return '-'
  return at.toLocaleString(locale, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

const SUMMARY_MAX = 120

function summaryOf(row: CampaignRow): string {
  const source = row.type === 'sms' ? (row.text || '') : (row.subject || '')
  const text = source.replace(/\s+/g, ' ').trim()
  if (!text)
    return row.type === 'sms' ? 'No message yet' : 'No subject yet'
  return text.length > SUMMARY_MAX ? `${text.slice(0, SUMMARY_MAX - 3).trimEnd()}...` : text
}

function whenLabelOf(row: CampaignRow, locale?: string): string {
  if (row.sent_at)
    return `Sent ${formatSeen(row.sent_at, locale)}`
  if (row.scheduled_at)
    return `${row.status === 'scheduled' ? 'Goes out' : 'Planned for'} ${formatMoment(row.scheduled_at, locale)}`
  return `Last changed ${formatSeen(row.updated_at, locale)}`
}

function progressLabelOf(row: CampaignRow, status: string): string {
  const total = Number(row.audience_size) || 0
  if (total === 0 || ['draft', 'scheduled'].includes(status))
    return ''
  return `${Number(row.sent_count) || 0} of ${total} sent`
}

/** Who an email comes from. One with no sender cannot be sent, and the label says so. */
function fromLabelOf(row: CampaignRow): string {
  const address = (row.from_address || '').trim()
  if (!address)
    return NO_SENDER_LABEL
  return fromLine((row.from_name || '').trim(), address)
}

/** Normalize one API row into the shape the list renders. */
export function toCampaignView(row: CampaignRow, audiences: AudienceOption[] = [], locale?: string): CampaignView {
  const status = String(row.status || 'draft')
  const audienceId = audienceIdOf(row.segment_definition)
  const segmentId = segmentIdOf(row.segment_definition)
  const named = audiences.find(item => segmentId ? item.segment && item.id === segmentId : !item.segment && item.id === audienceId)

  const audienceLabel = segmentId ? (named?.name ?? `Segment ${segmentId}`) : audienceId ? (named?.name ?? `Audience ${audienceId}`) : EVERY_CONTACT_LABEL
  const unsent = !row.snapshot_at
  const editable = unsent && ['draft', 'paused'].includes(status)
  // One paused before it went out is scheduled again, not resumed.
  const resumes = status === 'paused' && !unsent
  const later = !resumes && !!row.scheduled_at && new Date(row.scheduled_at).getTime() > Date.now()

  return {
    id: row.id,
    name: (row.name || '').trim() || `Campaign ${row.id}`,
    channelLabel: channelLabel(row.type),
    status,
    statusLabel: statusLabel(status),
    reason: (row.status_reason || '').trim(),
    summary: summaryOf(row),
    // An id with no matching name is an audience that was deleted, or one
    // past the picker's first page. Named by its id rather than guessed at.
    audienceLabel,
    fromLabel: row.type === 'sms' ? '' : fromLabelOf(row),
    whenLabel: whenLabelOf(row, locale),
    progressLabel: progressLabelOf(row, status),
    canSend: (DISPATCHABLE_STATUSES as readonly string[]).includes(status),
    sendLabel: resumes ? 'Resume' : later ? 'Schedule' : 'Send',
    sendQuestion: resumes ? `Go on sending to: ${audienceLabel}?` : later ? `Send to ${audienceLabel} on ${formatMoment(row.scheduled_at, locale)}?` : `Send now to: ${audienceLabel}?`,
    sendAnswer: resumes ? 'Yes, go on' : later ? 'Yes, schedule it' : 'Yes, send it',
    canPause: (PAUSABLE_STATUSES as readonly string[]).includes(status),
    canCancel: (CANCELLABLE_STATUSES as readonly string[]).includes(status),
    // Only when the sender said some of it did not arrive.
    canRetry: (RETRYABLE_STATUSES as readonly string[]).includes(status) && /could (?:not )?be delivered/.test(row.status_reason || ''),
    canEdit: editable,
    canDelete: unsent && (editable || status === 'cancelled'),
    canTest: editable && row.type !== 'sms',
    draft: {
      name: row.name || '',
      channel: row.type === 'sms' ? 'sms' : 'email',
      subject: row.subject || '',
      text: row.text || '',
      audienceId: audienceId ?? 0,
      segmentId: segmentId ?? 0,
      sender: (row.from_address || '').trim()
        ? { name: (row.from_name || '').trim(), address: String(row.from_address).trim(), replyTo: (row.reply_to || '').trim() }
        : null,
      sendAt: toLocalInput(row.scheduled_at),
      hasTemplate: !!(row.template || '').trim(),
    },
  }
}

export function toCampaignViews(body: { data?: CampaignRow[] } | null | undefined, audiences: AudienceOption[] = [], locale?: string): CampaignView[] {
  return (body?.data ?? []).map(row => toCampaignView(row, audiences, locale))
}

/** What the create form holds. `audienceId` is '' for every active contact. */
export interface CampaignDraft {
  name?: string
  channel?: string
  subject?: string
  text?: string
  audienceId?: string | number
  /** Set instead of an audience to send to a segment. */
  segmentId?: number
  /** The sender picked for an email, or none when it is to be chosen later. */
  sender?: { name: string, address: string, replyTo?: string } | null
  /** `YYYY-MM-DDTHH:mm` on this device's clock, or '' to send when Send is pressed. */
  sendAt?: string
}

/** Why a draft cannot be saved, against the limits the model declares. */
export function draftError(draft: CampaignDraft, now: Date = new Date()): string {
  const name = (draft.name ?? '').trim()
  const subject = (draft.subject ?? '').trim()
  const text = (draft.text ?? '').trim()
  if (name.length < CAMPAIGN_NAME_MIN)
    return `A campaign name needs at least ${CAMPAIGN_NAME_MIN} characters.`
  if (name.length > CAMPAIGN_NAME_MAX)
    return `A campaign name can be at most ${CAMPAIGN_NAME_MAX} characters.`
  if (draft.channel !== 'sms' && !subject)
    return 'An email campaign needs a subject line.'
  if (subject.length > CAMPAIGN_SUBJECT_MAX)
    return `A subject line can be at most ${CAMPAIGN_SUBJECT_MAX} characters.`
  if (!text)
    return 'A campaign needs a message to send.'
  if (draft.sendAt) {
    const at = fromLocalInput(draft.sendAt)
    if (!at)
      return 'That is not a date and time.'
    if (new Date(at) <= now)
      return 'That time has passed. Pick a later one, or clear it to send when you press Send.'
  }
  return ''
}

export interface CampaignPayload {
  name: string
  type: 'email' | 'sms'
  subject?: string
  text: string
  segment_definition?: string
  from_name?: string
  from_address?: string
  reply_to?: string
  scheduled_at?: string
}

/**
 * The request body for a new campaign.
 *
 * It carries no status: a new campaign is a draft, creating one never sends it, and sending is its own
 * confirmed step on the list. An SMS carries no subject. With no audience the
 * `segment_definition` is left out, which the dispatch action reads as every
 * active contact, so the page says exactly that where the audience would be.
 * An email may carry the sender it comes from, copied onto the campaign so a
 * later change to that sender does not change a campaign already written.
 */
export function campaignPayload(draft: CampaignDraft): CampaignPayload {
  const type = draft.channel === 'sms' ? 'sms' : 'email'
  const payload: CampaignPayload = {
    name: (draft.name ?? '').trim(),
    type,
    text: (draft.text ?? '').trim(),
  }
  if (type === 'email') {
    payload.subject = (draft.subject ?? '').trim()
    // Left out when no sender is picked: a draft may wait for one, and
    // sending refuses it until it has one. Never sent for SMS.
    const address = (draft.sender?.address ?? '').trim()
    if (address) {
      payload.from_address = address
      payload.from_name = (draft.sender?.name ?? '').trim() || address
      const replyTo = (draft.sender?.replyTo ?? '').trim()
      if (replyTo)
        payload.reply_to = replyTo
    }
  }
  const audienceId = Number(draft.audienceId)
  if (draft.segmentId)
    payload.segment_definition = JSON.stringify({ segmentId: draft.segmentId })
  else if (Number.isInteger(audienceId) && audienceId > 0)
    payload.segment_definition = JSON.stringify({ audienceId })
  const at = fromLocalInput(draft.sendAt)
  if (at)
    payload.scheduled_at = at
  return payload
}

/** The body for saving over a campaign: everything the form holds, so what was cleared is cleared. */
export function campaignChanges(draft: CampaignDraft): Record<string, unknown> {
  return { subject: null, from_name: null, from_address: null, reply_to: null, segment_definition: null, scheduled_at: null, ...campaignPayload(draft) }
}

/** Whether the form holds something its last save, or an empty form, does not. */
export function draftChanged(draft: CampaignDraft, saved: CampaignForm): boolean {
  const held = (form: CampaignDraft): string => JSON.stringify([form.name?.trim() ?? '', form.channel ?? 'email', form.subject?.trim() ?? '', form.text?.trim() ?? '', Number(form.audienceId) || 0, form.segmentId || 0, form.sender?.address ?? '', form.sendAt ?? ''])
  return held(draft) !== held(saved)
}

/** What a preview answers with. */
export interface CampaignPreview {
  html: string
  text: string
  /** Said under it: how many texts it takes, or what is missing from it. */
  note: string
}

export function toCampaignPreview(body: { data?: { type?: string, html?: string, text?: string, segments?: number, hasMailingAddress?: boolean } } | null | undefined): CampaignPreview {
  const data = body?.data ?? {}
  const segments = Math.max(1, Number(data.segments) || 1)
  const note = data.type === 'sms'
    ? `${segments} ${segments === 1 ? 'text' : 'texts'} for each person.`
    : data.hasMailingAddress ? '' : 'Your postal address goes in the footer. Add it on the Settings page before you send.'
  return { html: data.html ?? '', text: data.text ?? '', note }
}

/** What the dispatch action answered with, in words. */
export function dispatchResultMessage(body: { queued?: number | null, status?: string | null } | null | undefined): string {
  const queued = Math.max(0, Number(body?.queued) || 0)
  if (body?.status === 'scheduled')
    return 'Scheduled. Who it goes to is read when its time comes, so people who join before then are included.'
  if (queued === 0)
    return 'Sending to whoever is left on its list.'
  return `Queued for ${queued} ${queued === 1 ? 'recipient' : 'recipients'}. Each one is checked for consent before it is sent.`
}

/** What to tell someone when the listing failed. */
export function listErrorMessage(status: number): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to see your campaigns.'
  if (status === 403)
    return 'This account is not an active member of a workspace, so it has no campaigns to show.'
  if (status === 429)
    return 'Too many requests just now. Wait a moment and try again.'
  if (status >= 500)
    return 'Campaigns could not be loaded because the API is not answering.'
  return `Campaigns could not be loaded (${status}).`
}

/** What to tell someone when a save or a status change failed. */
export function saveErrorMessage(status: number, reason?: unknown): string {
  if ((status === 422 || status === 409) && typeof reason === 'string' && reason.trim())
    return `${reason.trim().replace(/\.$/, '')}.`
  if (status === 422)
    return 'That campaign was rejected as invalid. Check the name, the subject and the message.'
  if (status === 404)
    return 'That campaign no longer exists. The list has been refreshed.'
  if (status === 401)
    return 'Your session has ended. Sign in again to save this campaign.'
  if (status === 403)
    return 'That request was refused. Reload the page and try again.'
  return `The campaign could not be saved (${status}).`
}

/** What each action is called when it did not work. */
const ACTION_FAILED: Record<CampaignAction, string> = {
  dispatch: 'The campaign could not be sent',
  pause: 'The campaign could not be paused',
  cancel: 'The campaign could not be cancelled',
  retry: 'The campaign could not be retried',
}

/**
 * What to tell someone when an action on a campaign was refused.
 *
 * The API says why in words written for the person reading, a domain that is
 * not verified or an allowance that is spent, so its reason is shown wherever
 * it gives one. A lapsed session and a rate limit are answered before the
 * action runs, and are explained here.
 */
export function actionErrorMessage(action: CampaignAction, status: number, reason?: unknown): string {
  if (status === 401)
    return `Your session has ended. Sign in again. ${ACTION_FAILED[action]}.`
  if (status === 429)
    return 'Too many requests just now. Wait a minute and try again.'
  if (status < 500 && typeof reason === 'string' && reason.trim())
    return `${reason.trim().replace(/\.$/, '')}.`
  return `${ACTION_FAILED[action]} (${status}).`
}

/** What to say when an action other than sending worked. */
export function actionDoneMessage(action: CampaignAction, body?: { queued?: number | null, notSent?: number | null } | null): string {
  if (action === 'pause')
    return 'Paused. Press Send to go on from where it stopped.'
  if (action === 'cancel') {
    const left = Math.max(0, Number(body?.notSent) || 0)
    return left > 0 ? `Cancelled. ${left} ${left === 1 ? 'person was' : 'people were'} not written to.` : 'Cancelled.'
  }
  if (action === 'retry') {
    const queued = Math.max(0, Number(body?.queued) || 0)
    return `Trying ${queued} ${queued === 1 ? 'recipient' : 'recipients'} again.`
  }
  return dispatchResultMessage(body)
}
