/**
 * The campaigns list, the rows it turns into, and the create and send bodies.
 *
 * Three things here are load-bearing. A new campaign is always a draft, so
 * creating one never sends it. The audience the page names is read the same
 * way the dispatch action reads it. And the Send control is offered only
 * from the statuses that action accepts.
 */
import { describe, expect, test } from 'bun:test'
import {
  actionDoneMessage,
  actionErrorMessage,
  audienceIdOf,
  audiencesUrl,
  CAMPAIGN_CHANNELS,
  CAMPAIGN_NAME_MAX,
  CAMPAIGN_SUBJECT_MAX,
  campaignChanges,
  campaignPayload,
  CAMPAIGNS_ENDPOINT,
  CAMPAIGNS_PER_PAGE,
  campaignsUrl,
  campaignTestUrl,
  campaignUrl,
  channelLabel,
  dispatchResultMessage,
  campaignActionUrl,
  draftChanged,
  draftError,
  EMPTY_FORM,
  EVERY_CONTACT_LABEL,
  fromLocalInput,
  listErrorMessage,
  saveErrorMessage,
  segmentIdOf,
  statusLabel,
  toAudienceOptions,
  toCampaignPreview,
  toCampaignView,
  toCampaignViews,
  toLocalInput,
  toSenderOptions,
  verifiedSendersUrl,
} from '../../resources/data/campaigns-query'

function params(url: string): Record<string, string> {
  return Object.fromEntries(new URL(url, 'https://commshq.org').searchParams.entries())
}

const AUDIENCES = [{ id: 5, name: 'Weekly readers' }, { id: 8, name: 'Product updates' }]

describe('the requests', () => {
  test('it lists from the endpoint the framework model publishes, newest first', () => {
    expect(CAMPAIGNS_ENDPOINT).toBe('/api/campaigns')
    expect(params(campaignsUrl())).toEqual({ per_page: String(CAMPAIGNS_PER_PAGE), sort: '-created_at,-id' })
  })

  test('status is an equality filter, and an empty one is not sent', () => {
    expect(params(campaignsUrl({ status: 'draft', page: 3 }))).toMatchObject({ status: 'draft', page: '3' })
    expect(params(campaignsUrl({ status: '' }))).not.toHaveProperty('status')
  })

  test('one campaign is addressed by its id, and sent through the app route', () => {
    expect(campaignUrl(12)).toBe('/api/campaigns/12')
    expect(campaignActionUrl(12, 'dispatch')).toBe('/api/v1/campaigns/12/dispatch')
  })

  test('the dispatch address is the route routes/api.ts registers', async () => {
    const routes = await Bun.file(new URL('../../routes/api.ts', import.meta.url)).text()
    expect(routes).toContain("route.post('/v1/campaigns/{id}/dispatch'")
  })

  test('audiences for the picker come by name', () => {
    expect(params(audiencesUrl())).toEqual({ per_page: '100', sort: 'name,id' })
  })
})

describe('the audience a campaign is for', () => {
  test('it is segment_definition.audienceId, as a string or an object', () => {
    expect(audienceIdOf('{"audienceId":5}')).toBe(5)
    expect(audienceIdOf({ audienceId: '8' })).toBe(8)
  })

  test('anything else means no audience, the way the dispatch action reads it', () => {
    for (const value of [null, undefined, '', 'not json', '{"operator":"and","rules":[]}', { audienceId: 0 }, { audienceId: -2 }, { audienceId: 1.5 }])
      expect(audienceIdOf(value)).toBeUndefined()
  })

  test('the sender reads the same field with the same rule', async () => {
    const { campaignAudienceId } = await import('../../app/Support/campaignDelivery')
    for (const written of ['{"audienceId":5}', { audienceId: '5' }, { audienceId: 0 }, { audienceId: 2.5 }, 'nope', null, '[]'])
      expect(campaignAudienceId(written)).toBe(audienceIdOf(written))
  })

  test('picker options fall back to the id when a name is blank', () => {
    expect(toAudienceOptions({ data: [{ id: 5, name: ' Weekly readers ' }, { id: 9, name: '' }] })).toEqual([
      { id: 5, name: 'Weekly readers' },
      { id: 9, name: 'Audience 9' },
    ])
    expect(toAudienceOptions(null)).toEqual([])
  })
})

describe('the segment a campaign is for', () => {
  const targets = [{ id: 5, name: 'Weekly readers' }, { id: 5, name: 'Bought this month', segment: true }]
  const row = { id: 1, segment_definition: '{"segmentId":5}' }

  test('it is named, not mistaken for the audience with the same number', () => {
    expect(toCampaignView(row, targets).audienceLabel).toBe('Bought this month')
    expect(toCampaignView({ id: 1, segment_definition: '{"audienceId":5}' }, targets).audienceLabel).toBe('Weekly readers')
    expect(toCampaignView(row).audienceLabel).toBe('Segment 5')
  })

  test('it is saved in place of an audience, and changing it is a change', () => {
    const { draft } = toCampaignView(row)
    expect(draft).toMatchObject({ audienceId: 0, segmentId: 5 })
    expect(campaignPayload(draft).segment_definition).toBe('{"segmentId":5}')
    expect(draftChanged({ ...draft, segmentId: 0, audienceId: 5 }, draft)).toBe(true)
  })

  test('the sender reads it with the same rule', async () => {
    const { campaignSegmentId } = await import('../../app/Support/campaignDelivery')
    for (const written of ['{"segmentId":5}', { segmentId: '5' }, { segmentId: 0 }, { audienceId: 2 }, 'nope', null])
      expect(campaignSegmentId(written)).toBe(segmentIdOf(written))
  })
})

describe('a row on the list', () => {
  test('an email draft shows its subject and its audience by name', () => {
    const view = toCampaignView({ id: 1, name: 'Sunday issue', type: 'email', status: 'draft', subject: 'A calmer week', segment_definition: '{"audienceId":5}', updated_at: '2026-11-10T09:00:00Z' }, AUDIENCES, 'en-US')
    expect(view).toMatchObject({ name: 'Sunday issue', channelLabel: 'Email', statusLabel: 'Draft', summary: 'A calmer week', audienceLabel: 'Weekly readers', whenLabel: 'Last changed Nov 10, 2026' })
  })

  test('an SMS shows the opening of its message, cut to length', () => {
    const view = toCampaignView({ id: 2, type: 'sms', status: 'draft', text: 'x'.repeat(300) })
    expect(view.channelLabel).toBe('SMS')
    expect(view.summary).toHaveLength(120)
    expect(view.summary.endsWith('...')).toBe(true)
  })

  test('no audience is said in words, and an unknown one by its id', () => {
    expect(toCampaignView({ id: 3 }, AUDIENCES).audienceLabel).toBe(EVERY_CONTACT_LABEL)
    expect(toCampaignView({ id: 3, segment_definition: { audienceId: 77 } }, AUDIENCES).audienceLabel).toBe('Audience 77')
  })

  test('the date it shows is the sent date, then the scheduled one', () => {
    expect(toCampaignView({ id: 4, status: 'sent', sent_at: '2026-11-01T12:00:00Z', scheduled_at: '2026-10-30T12:00:00Z' }, [], 'en-US').whenLabel).toBe('Sent Nov 1, 2026')
    expect(toCampaignView({ id: 4, status: 'scheduled', scheduled_at: '2026-12-01T12:00:00Z' }, [], 'en-US').whenLabel).toMatch(/^Goes out Dec 1, 2026,? (at )?\d+:00/)
    // A time on a draft is only a plan until somebody presses Schedule.
    expect(toCampaignView({ id: 4, status: 'draft', scheduled_at: '2026-12-01T12:00:00Z' }, [], 'en-US').whenLabel).toStartWith('Planned for ')
  })

  test('Send is offered for a draft, and to go on with a paused campaign', () => {
    const sendable = ['draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled', 'failed'].filter(status => toCampaignView({ id: 5, status }).canSend)
    expect(sendable).toEqual(['draft', 'paused'])
    expect(toCampaignView({ id: 5, status: 'draft' })).toMatchObject({ sendLabel: 'Send', sendAnswer: 'Yes, send it' })
    expect(toCampaignView({ id: 5, status: 'paused', snapshot_at: '2026-11-01T12:00:00Z' })).toMatchObject({ sendLabel: 'Resume', sendAnswer: 'Yes, go on' })
    // Paused before anybody was written to: there is nothing to go on with.
    expect(toCampaignView({ id: 5, status: 'paused' }).sendLabel).toBe('Send')
    expect(toCampaignView({ id: 5, status: 'draft', scheduled_at: '2099-01-01T00:00:00Z' }).sendLabel).toBe('Schedule')
  })

  test('it says why it stopped, how far it got, and offers the failures again', () => {
    const paused = toCampaignView({ id: 8, status: 'paused', status_reason: 'This workspace has used its email allowance for this month', audience_size: 500, sent_count: 120 })
    expect(paused).toMatchObject({ reason: 'This workspace has used its email allowance for this month', progressLabel: '120 of 500 sent', canRetry: false })
    expect(toCampaignView({ id: 8, status: 'sent', status_reason: '3 messages could not be delivered' }).canRetry).toBe(true)
    expect(toCampaignView({ id: 8, status: 'failed', status_reason: 'Nobody in this audience has agreed to receive email' }).canRetry).toBe(false)
    expect(toCampaignView({ id: 8, status: 'draft', audience_size: 0 }).progressLabel).toBe('')
  })

  test('a finished campaign offers nothing', () => {
    for (const status of ['sent', 'cancelled', 'failed'])
      expect(toCampaignView({ id: 6, status })).toMatchObject({ canSend: false, canPause: false, canCancel: false })
    expect(toCampaignView({ id: 6, status: 'sending' })).toMatchObject({ canSend: false, canPause: true, canCancel: true })
  })

  test('it can be changed until it has gone to somebody', () => {
    const at = '2026-11-01T12:00:00Z'
    const allowed = (row: object) => { const { canEdit, canDelete, canTest } = toCampaignView({ id: 9, type: 'email', ...row }); return [canEdit, canDelete, canTest] }
    expect(allowed({ status: 'draft' })).toEqual([true, true, true])
    expect(allowed({ status: 'draft', type: 'sms' })).toEqual([true, true, false])
    expect(allowed({ status: 'paused' })).toEqual([true, true, true])
    expect(allowed({ status: 'cancelled' })).toEqual([false, true, false])
    for (const row of [{ status: 'scheduled' }, { status: 'sending' }, { status: 'sent', snapshot_at: at }, { status: 'paused', snapshot_at: at }])
      expect(allowed(row)).toEqual([false, false, false])
  })

  test('labels cover the unknown and the missing', () => {
    expect(channelLabel('multi-channel')).toBe('Multi channel')
    expect(channelLabel(null)).toBe('Unknown')
    expect(statusLabel('archived')).toBe('Archived')
    expect(toCampaignViews(null)).toEqual([])
    expect(toCampaignView({ id: 7, name: ' ' }).name).toBe('Campaign 7')
  })
})

describe('creating one', () => {
  const draft = { name: 'Sunday issue', channel: 'email', subject: 'A calmer week', text: 'Hello', audienceId: '5' }

  test('a complete draft has no error', () => {
    expect(draftError(draft)).toBe('')
    expect(draftError({ name: 'Flash text', channel: 'sms', text: 'Doors open at 9' })).toBe('')
  })

  test('it holds the name, subject and message to the model limits', () => {
    expect(draftError({ ...draft, name: 'ab' })).toContain('at least 3')
    expect(draftError({ ...draft, name: 'n'.repeat(CAMPAIGN_NAME_MAX + 1) })).toContain(`at most ${CAMPAIGN_NAME_MAX}`)
    expect(draftError({ ...draft, subject: ' ' })).toContain('subject line')
    expect(draftError({ ...draft, subject: 's'.repeat(CAMPAIGN_SUBJECT_MAX + 1) })).toContain(`at most ${CAMPAIGN_SUBJECT_MAX}`)
    expect(draftError({ ...draft, text: '' })).toContain('message')
  })

  test('the body says nothing about status, which only the actions change', () => {
    expect(campaignPayload(draft)).toEqual({ name: 'Sunday issue', type: 'email', subject: 'A calmer week', text: 'Hello', segment_definition: '{"audienceId":5}' })
  })

  test('an SMS carries no subject, and no audience means no segment definition', () => {
    const payload = campaignPayload({ name: 'Flash text', channel: 'sms', subject: 'ignored', text: 'Doors open at 9', audienceId: '' })
    expect(payload).toEqual({ name: 'Flash text', type: 'sms', text: 'Doors open at 9' })
  })

  test('only the channels the job delivers are offered', () => {
    expect(CAMPAIGN_CHANNELS.map(item => item.value)).toEqual(['email', 'sms'])
    expect(campaignPayload({ ...draft, channel: 'push' }).type).toBe('email')
  })
})

describe('who an email comes from', () => {
  const maya = { name: 'Maya', address: 'maya@example.com', replyTo: 'replies@example.com' }

  test('the picker asks for verified email senders', () => {
    expect(params(verifiedSendersUrl())).toEqual({ per_page: '50', channel: 'email', status: 'verified', sort: 'name,id' })
    expect(verifiedSendersUrl().startsWith('/api/v1/sender-identities?')).toBe(true)
  })

  test('only verified senders with an address become options', () => {
    const options = toSenderOptions({ data: [
      { id: 1, name: 'Maya', address: 'maya@example.com', reply_to: 'replies@example.com', status: 'verified' },
      { id: 2, name: 'Waiting', address: 'w@example.org', status: 'pending' },
      { id: 3, name: 'No address', address: ' ', status: 'verified' },
      { id: 4, name: '', address: 'bare@example.com', status: 'verified' },
    ] })
    expect(options).toEqual([
      { id: 1, name: 'Maya', address: 'maya@example.com', replyTo: 'replies@example.com', label: 'Maya <maya@example.com>' },
      { id: 4, name: 'bare@example.com', address: 'bare@example.com', replyTo: '', label: 'bare@example.com' },
    ])
    expect(toSenderOptions(null)).toEqual([])
  })

  test('a picked sender is copied onto an email campaign', () => {
    expect(campaignPayload({ name: 'Sunday issue', channel: 'email', subject: 'Hi', text: 'Hello', sender: maya })).toMatchObject({ from_name: 'Maya', from_address: 'maya@example.com', reply_to: 'replies@example.com' })
  })

  test('no sender leaves the From off the row, and SMS never carries one', () => {
    const email = campaignPayload({ name: 'Sunday issue', channel: 'email', subject: 'Hi', text: 'Hello', sender: null })
    for (const key of ['from_name', 'from_address', 'reply_to'])
      expect(email).not.toHaveProperty(key)
    const sms = campaignPayload({ name: 'Flash text', channel: 'sms', text: 'Doors open at 9', sender: maya })
    expect(sms).toEqual({ name: 'Flash text', type: 'sms', text: 'Doors open at 9' })
  })

  test('a row says which address it will use', () => {
    expect(toCampaignView({ id: 1, type: 'email', from_name: 'Maya', from_address: 'maya@example.com' }).fromLabel).toBe('Maya <maya@example.com>')
    expect(toCampaignView({ id: 1, type: 'email' }).fromLabel).toContain('Choose a sender')
    expect(toCampaignView({ id: 1, type: 'sms', from_address: 'maya@example.com' }).fromLabel).toBe('')
  })
})

describe('changing one', () => {
  const row = { id: 3, name: 'Sunday issue', type: 'email', status: 'draft', subject: 'Hi', text: 'Hello', segment_definition: { audienceId: 5 }, from_name: 'Maya', from_address: 'maya@example.com', reply_to: 'r@example.com', scheduled_at: '2099-01-01T10:30:00.000Z' }

  test('opening and saving one without a change sends the same campaign back', () => {
    const { draft } = toCampaignView(row)
    expect(draftChanged(draft, draft)).toBe(false)
    expect(campaignChanges(draft)).toEqual({ name: 'Sunday issue', type: 'email', subject: 'Hi', text: 'Hello', segment_definition: '{"audienceId":5}', from_name: 'Maya', from_address: 'maya@example.com', reply_to: 'r@example.com', scheduled_at: '2099-01-01T10:30:00.000Z' })
  })

  test('what was cleared is cleared, not left as it was', () => {
    const { draft } = toCampaignView(row)
    expect(campaignChanges({ ...draft, audienceId: 0, sender: null, sendAt: '' })).toMatchObject({ segment_definition: null, from_address: null, scheduled_at: null })
    expect(draftChanged({ ...draft, sendAt: '' }, draft)).toBe(true)
    expect(draftChanged({ ...EMPTY_FORM }, EMPTY_FORM)).toBe(false)
  })

  test('a time is read and shown on this device\'s clock', () => {
    expect(fromLocalInput(toLocalInput('2026-12-01T09:05:00.000Z'))).toBe('2026-12-01T09:05:00.000Z')
    expect(toLocalInput(null)).toBe('')
    expect(fromLocalInput('soon')).toBeNull()
    const draft = { name: 'Sunday issue', channel: 'sms', text: 'Hi' }
    const now = new Date('2026-12-01T12:00:00Z')
    expect(draftError({ ...draft, sendAt: toLocalInput('2026-12-01T11:00:00Z') }, now)).toContain('has passed')
    expect(draftError({ ...draft, sendAt: toLocalInput('2026-12-01T13:00:00Z') }, now)).toBe('')
  })

  test('a preview says what is missing from it, or how many texts it takes', () => {
    expect(campaignTestUrl(3)).toBe('/api/v1/campaigns/3/test')
    expect(toCampaignPreview({ data: { type: 'email', html: '<p>Hi</p>', text: 'Hi', hasMailingAddress: true } })).toEqual({ html: '<p>Hi</p>', text: 'Hi', note: '' })
    expect(toCampaignPreview({ data: { type: 'email', html: '<p>Hi</p>', hasMailingAddress: false } }).note).toContain('postal address')
    expect(toCampaignPreview({ data: { type: 'sms', text: 'Hi', segments: 2 } }).note).toBe('2 texts for each person.')
  })
})

describe('what it says back', () => {
  test('a send reports how many were queued', () => {
    expect(dispatchResultMessage({ queued: 1 })).toContain('1 recipient.')
    expect(dispatchResultMessage({ queued: 240 })).toContain('240 recipients.')
    expect(dispatchResultMessage({ queued: 12, status: 'scheduled' })).toContain('Scheduled')
    expect(actionDoneMessage('cancel', { notSent: 1 })).toBe('Cancelled. 1 person was not written to.')
    expect(actionDoneMessage('retry', { queued: 3 })).toBe('Trying 3 recipients again.')
  })

  test('each failure names what happened', () => {
    expect(listErrorMessage(401)).toContain('Sign in again')
    expect(listErrorMessage(503)).toContain('not answering')
    expect(saveErrorMessage(422)).toContain('invalid')
    expect(saveErrorMessage(404)).toContain('no longer exists')
    expect(actionErrorMessage('dispatch', 422, 'This campaign has no message')).toBe('This campaign has no message.')
    expect(actionErrorMessage('dispatch', 429, 'Too many')).toContain('Wait a minute')
    expect(actionErrorMessage('cancel', 500, 'SQLITE_ERROR')).toBe('The campaign could not be cancelled (500).')
    expect(actionErrorMessage('pause', 401)).toContain('Sign in again')
  })
})
