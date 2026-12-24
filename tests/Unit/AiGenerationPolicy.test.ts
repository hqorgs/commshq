import { describe, expect, it } from 'bun:test'
import { canGenerateAi, draftProblem, microDollars, parseAiPurpose, validAiPrompt, validIdempotencyKey } from '../../app/Support/aiGenerationPolicy'

describe('AI generation policy', () => {
  it('limits generation and review to publishing roles', () => {
    expect(canGenerateAi('owner')).toBe(true)
    expect(canGenerateAi('admin')).toBe(true)
    expect(canGenerateAi('member')).toBe(true)
    expect(canGenerateAi('viewer')).toBe(false)
  })

  it('accepts only declared purposes and bounded prompts', () => {
    expect(parseAiPurpose('writing')).toBe('writing')
    expect(parseAiPurpose('unknown')).toBeNull()
    expect(validAiPrompt('Write a concise welcome message for new readers.')).not.toBeNull()
    expect(validAiPrompt('Too short')).toBeNull()
    expect(validAiPrompt('x'.repeat(8_001))).toBeNull()
  })

  it('requires a bounded transport-safe idempotency key', () => {
    expect(validIdempotencyKey('draft:welcome:01J123456789')).toBe('draft:welcome:01J123456789')
    expect(validIdempotencyKey('short')).toBeNull()
    expect(validIdempotencyKey('x'.repeat(201))).toBeNull()
    expect(validIdempotencyKey('draft key with spaces')).toBeNull()
  })

  it('keeps only an answer the model finished', () => {
    expect(draftProblem({ content: 'Hello', finishReason: 'end_turn' })).toBeNull()
    expect(draftProblem({ content: 'Hel', finishReason: 'max_tokens' })).toBe('too_long')
    expect(draftProblem({ content: '', finishReason: 'refusal' })).toBe('refused')
    expect(draftProblem({ content: ' ', finishReason: 'end_turn' })).toBe('empty')
  })

  it('keeps cost in millionths of a dollar', () => {
    expect(microDollars(0.0123456)).toBe(12_346)
    expect(microDollars(Number.NaN)).toBe(0)
  })
})
