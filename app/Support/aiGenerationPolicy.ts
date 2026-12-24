export const AI_PURPOSES = ['writing', 'segmentation', 'summary', 'optimization', 'recommendation'] as const
export type AiPurpose = typeof AI_PURPOSES[number]

const ALLOWED_ROLES = new Set(['owner', 'admin', 'member'])

export function canGenerateAi(role: unknown): boolean {
  return ALLOWED_ROLES.has(String(role || '').toLowerCase())
}

export function parseAiPurpose(value: unknown): AiPurpose | null {
  const purpose = String(value || '').toLowerCase()
  return AI_PURPOSES.includes(purpose as AiPurpose) ? purpose as AiPurpose : null
}

export function validAiPrompt(value: unknown): string | null {
  const prompt = String(value || '').trim()
  return prompt.length >= 20 && prompt.length <= 8_000 ? prompt : null
}

export interface DraftAnswer {
  content: string
  finishReason?: string
}

/**
 * Why an answer cannot be kept as a draft, or null when it can. A model that
 * declines or runs out of room still answers, with a reason to look at.
 */
export function draftProblem(answer: DraftAnswer): 'refused' | 'too_long' | 'empty' | null {
  if (answer.finishReason === 'refusal' || answer.finishReason === 'guardrail_intervened' || answer.finishReason === 'content_filtered')
    return 'refused'
  if (answer.finishReason === 'max_tokens' || answer.finishReason === 'model_context_window_exceeded')
    return 'too_long'
  return answer.content.trim() ? null : 'empty'
}

/** Dollars as the whole millionths the cost columns hold. */
export function microDollars(usd: number): number {
  return Number.isFinite(usd) && usd > 0 ? Math.round(usd * 1_000_000) : 0
}

export function validIdempotencyKey(value: unknown): string | null {
  const key = String(value || '').trim()
  return key.length >= 16 && key.length <= 200 && /^[\w.:-]+$/.test(key) ? key : null
}
