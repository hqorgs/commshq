/**
 * Asking for an AI draft and deciding what becomes of it.
 *
 * `POST /api/v1/ai/generate` writes a draft and stores it. It is a suggestion
 * until somebody accepts it: `POST /api/v1/ai-generations/{id}/decision`
 * records who did, or that it was thrown away. Nothing here sends anything.
 */
export const AI_GENERATE_ENDPOINT = '/api/v1/ai/generate'
export const AI_GENERATIONS_ENDPOINT = '/api/v1/ai-generations'

/** The limits the endpoint holds a request to. */
export const AI_PROMPT_MIN = 20
export const AI_PROMPT_MAX = 8_000

export type AiDecision = 'approved' | 'rejected'

export function aiDecisionUrl(id: number): string {
  return `${AI_GENERATIONS_ENDPOINT}/${Math.trunc(Number(id))}/decision`
}

/** Writing drafts nobody has decided on, so one is not lost to a reload. */
export function waitingDraftsUrl(): string {
  return `${AI_GENERATIONS_ENDPOINT}?${new URLSearchParams({ per_page: '5', status: 'draft', purpose: 'writing', sort: '-created_at,-id' })}`
}

export function aiPromptError(prompt: string): string {
  const length = prompt.trim().length
  if (length < AI_PROMPT_MIN)
    return `Say a little more about what to write: at least ${AI_PROMPT_MIN} characters.`
  return length > AI_PROMPT_MAX ? `Keep the description to ${AI_PROMPT_MAX.toLocaleString('en-US')} characters.` : ''
}

/** What to ask for, with the campaign it is for so the draft fits its channel. */
export function aiDraftRequest(prompt: string, campaign: { name?: string, channel?: string, subject?: string }): { purpose: 'writing', prompt: string, context: string } {
  const sms = campaign.channel === 'sms'
  const context = [
    sms
      ? 'This is a text message. Keep it under 300 characters, in plain text.'
      : 'This is an email in plain text, with a blank line between paragraphs and no markup. Put the subject line first, on its own line, as "Subject: ...".',
    'Reply with the message alone. Leave out placeholders and any unsubscribe line, which is added when it is sent.',
    campaign.name?.trim() ? `Campaign: ${campaign.name.trim()}` : '',
    !sms && campaign.subject?.trim() ? `Subject so far: ${campaign.subject.trim()}` : '',
  ].filter(Boolean).join('\n')
  return { purpose: 'writing', prompt: prompt.trim(), context }
}

export interface AiGenerationRow { id: number, output?: string | null, status?: string | null }

export interface AiDraft {
  id: number
  /** Empty when the draft names none. */
  subject: string
  text: string
}

/** A stored draft as the form takes it: a leading "Subject:" line is the subject, not part of the message. */
export function toAiDraft(row: AiGenerationRow | null | undefined): AiDraft | null {
  const output = String(row?.output ?? '').trim()
  if (!row || !output)
    return null
  const subject = /^\**subject(?: line)?:\**[ \t]*(.+?)\**[ \t]*(?:\r?\n|$)/i.exec(output)
  const text = subject ? output.slice(subject[0].length).trim() : output
  return { id: Number(row.id), subject: subject && text ? subject[1]!.trim() : '', text: text || output }
}

export function toAiDrafts(body: { data?: AiGenerationRow[] } | null | undefined): AiDraft[] {
  return (body?.data ?? []).flatMap(row => toAiDraft(row) ?? [])
}

/** What to say when a draft was not written. The endpoint's own reason is used where it is one a person can act on. */
export function aiErrorMessage(status: number, reason?: unknown): string {
  if (status === 401)
    return 'Your session has ended. Sign in again to use AI drafting.'
  if (status === 429 && String(reason ?? '').includes('quota'))
    return 'This workspace has no AI drafts left this month. A larger plan includes more, on the Billing page.'
  if (status === 429)
    return 'Too many requests just now. Wait a minute and try again.'
  if (status === 503)
    return 'AI drafting is not available right now.'
  if (status < 500 && typeof reason === 'string' && reason.trim())
    return `${reason.trim().replace(/\.$/, '')}.`
  return 'The draft could not be written. Try again in a minute.'
}
