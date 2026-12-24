/** Asking for an AI draft: what is asked, how the answer fills the form, and what a refusal says. */
import { describe, expect, test } from 'bun:test'
import { AI_PROMPT_MAX, aiDecisionUrl, aiDraftRequest, aiErrorMessage, aiPromptError, toAiDraft, toAiDrafts, waitingDraftsUrl } from '../../resources/data/ai-query'
import { holdNavigation, holdUnload, UNSAVED_QUESTION } from '../../resources/data/unsaved-work'

describe('asking for a draft', () => {
  test('the request fits the channel, and says the unsubscribe line is not its job', () => {
    const email = aiDraftRequest(' Tell readers about Thursday ', { name: 'Late opening', channel: 'email', subject: 'Open late' })
    expect(email).toMatchObject({ purpose: 'writing', prompt: 'Tell readers about Thursday' })
    expect(email.context).toContain('Campaign: Late opening')
    expect(email.context).toContain('Subject so far: Open late')
    expect(email.context).toContain('unsubscribe')
    expect(aiDraftRequest('x', { channel: 'sms', subject: 'left over' }).context).not.toContain('left over')
  })

  test('the description is held to the limits the endpoint has', async () => {
    expect(aiPromptError('too short')).toContain('at least 20')
    expect(aiPromptError('x'.repeat(AI_PROMPT_MAX + 1))).toContain('8,000')
    expect(aiPromptError('A note to readers about Thursday')).toBe('')
    const routes = await Bun.file(new URL('../../routes/api.ts', import.meta.url)).text()
    expect(routes).toContain("route.post('/v1/ai/generate'")
    expect(aiDecisionUrl(4)).toBe('/api/v1/ai-generations/4/decision')
    expect(waitingDraftsUrl()).toContain('status=draft')
  })
})

describe('the draft that comes back', () => {
  test('a leading subject line becomes the subject', () => {
    for (const first of ['Subject: Open late', '**Subject:** Open late', 'Subject line: Open late'])
      expect(toAiDraft({ id: 1, output: `${first}\n\nCome by.\n\nMaya` })).toEqual({ id: 1, subject: 'Open late', text: 'Come by.\n\nMaya' })
  })

  test('anything else is the message as it is', () => {
    expect(toAiDraft({ id: 2, output: 'Doors open at 9' })).toEqual({ id: 2, subject: '', text: 'Doors open at 9' })
    expect(toAiDraft({ id: 2, output: 'Subject: only this' })).toEqual({ id: 2, subject: '', text: 'Subject: only this' })
    expect(toAiDrafts({ data: [{ id: 3, output: ' ' }, { id: 4, output: 'Hi' }] }).map(draft => draft.id)).toEqual([4])
    expect(toAiDrafts(null)).toEqual([])
  })

  test('a spent allowance and a rate limit are different answers', () => {
    expect(aiErrorMessage(429, 'AI generation quota is unavailable or exhausted')).toContain('no AI drafts left')
    expect(aiErrorMessage(429, 'Too many requests')).toContain('Wait a minute')
    expect(aiErrorMessage(422, 'The AI model declined this request')).toBe('The AI model declined this request.')
    expect(aiErrorMessage(500, 'stack trace')).not.toContain('stack')
  })
})

describe('leaving with unsaved work', () => {
  test('nothing is asked when there is nothing to lose', () => {
    let asked = ''
    let held = 0
    const event = { preventDefault: () => { held++ } }
    holdUnload(event, false)
    holdNavigation(event, false, (question) => { asked = question; return false })
    expect([asked, held]).toEqual(['', 0])
    holdNavigation(event, true, (question) => { asked = question; return true })
    expect([asked, held]).toEqual([UNSAVED_QUESTION, 0])
    holdNavigation(event, true, () => false)
    holdUnload(event, true)
    expect(held).toBe(2)
  })
})
