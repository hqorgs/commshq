/** Asking for a draft, over HTTP, with Bedrock stood in for. */
import type { Person } from '../support/people'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import process from 'node:process'
import { refreshDatabase } from '@stacksjs/testing/database'
import { person } from '../support/people'
import { makeTeam, one, setAllowance, SETUP_TIMEOUT, used } from '../support/workspace'

const realFetch = globalThis.fetch
const KEYS = { AWS_ACCESS_KEY_ID: 'test', AWS_SECRET_ACCESS_KEY: 'test', AWS_REGION: 'us-east-1' }
const before = Object.fromEntries(Object.keys(KEYS).map(key => [key, process.env[key]]))
let teamId: number
let editor: Person
let asked: { url: string, body: any }[]
let answer: { text: string, stopReason: string }
let key = 0

beforeAll(async () => {
  await refreshDatabase()
  Object.assign(process.env, KEYS)
  globalThis.fetch = (async (input: any, init: any) => {
    const url = String(input?.url ?? input)
    if (!url.includes('bedrock-runtime'))
      return realFetch(input, init)
    asked.push({ url, body: JSON.parse(String(init.body)) })
    return Response.json({
      output: { message: { role: 'assistant', content: answer.text ? [{ text: answer.text }] : [] } },
      stopReason: answer.stopReason,
      usage: { inputTokens: 1000, outputTokens: 500, totalTokens: 1500 },
      metrics: { latencyMs: 1 },
    })
  }) as typeof fetch
}, SETUP_TIMEOUT)
afterAll(() => {
  globalThis.fetch = realFetch
  for (const [name, value] of Object.entries(before)) {
    if (value === undefined)
      delete process.env[name]
    else
      process.env[name] = value
  }
})
beforeEach(async () => {
  teamId = await makeTeam()
  await setAllowance(teamId, 'ai_generations', 5)
  editor = await person(teamId, 'member')
  asked = []
  answer = { text: 'Welcome aboard.', stopReason: 'end_turn' }
})

const ask = () => editor.as.withHeaders({ 'idempotency-key': `draft-test-${Date.now()}-${++key}` }).post('/api/v1/ai/generate', { purpose: 'writing', prompt: 'Write a short welcome message for new readers.' })

describe('AI drafts', () => {
  it('asks the configured model and keeps what it really used', async () => {
    const response = await ask()
    expect(response.status).toBe(201)
    expect(asked).toHaveLength(1)
    expect(decodeURIComponent(asked[0]!.url)).toContain('global.anthropic.claude-opus-4-6-v1')
    // Current models refuse a request that sets these.
    expect(asked[0]!.body.inferenceConfig).toEqual({ maxTokens: 8000 })
    // 1,000 tokens in at $5 a million and 500 out at $25 a million: 1.75 cents.
    expect(await one('SELECT status, output, input_tokens, output_tokens, cost FROM ai_generations WHERE team_id = ?', [teamId]))
      .toEqual({ status: 'draft', output: 'Welcome aboard.', input_tokens: 1000, output_tokens: 500, cost: 17_500 })
    expect(await one('SELECT provider_cost FROM usage_events WHERE team_id = ?', [teamId])).toEqual({ provider_cost: 17_500 })
    expect(await used(teamId, 'ai_generations')).toBe(1)
  })

  it('does not pass off a refusal or half an answer as a draft, or count it', async () => {
    answer = { text: '', stopReason: 'refusal' }
    expect((await ask()).status).toBe(422)
    answer = { text: 'Welcome ab', stopReason: 'max_tokens' }
    expect((await ask()).status).toBe(422)
    expect(await one('SELECT COUNT(*) AS n, SUM(cost) AS cost FROM ai_generations WHERE team_id = ? AND status = ?', [teamId, 'failed'])).toEqual({ n: 2, cost: 35_000 })
    expect(await used(teamId, 'ai_generations')).toBe(0)
  })
})
