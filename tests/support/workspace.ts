/**
 * A workspace to send from, in the test database: a team, a verified domain,
 * and a mail server and an SMS provider that record what they were handed.
 */
import { config } from '@stacksjs/config'
import { mail } from '@stacksjs/email'
import { normalizedRecipient } from '../../app/Support/deliveryPolicy'
import { sqlRun } from '../../app/Support/sqlRun'

/** Milliseconds a suite's setup may take. It replays every migration, which on a busy machine outlasts the usual five seconds. */
export const SETUP_TIMEOUT = 60_000

export const now = (offsetMs = 0): string => new Date(Date.now() + offsetMs).toISOString()

export async function insert(table: string, values: Record<string, unknown>): Promise<number> {
  const row = { uuid: crypto.randomUUID(), created_at: now(), updated_at: now(), ...values }
  const keys = Object.keys(row)
  const [made] = await sqlRun(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')}) RETURNING id`, Object.values(row))
  return Number(made!.id)
}

export async function one(sql: string, params: unknown[] = []): Promise<Record<string, any>> {
  return (await sqlRun(sql, params))[0] as Record<string, any>
}

export async function makeTeam(name = 'Sender'): Promise<number> {
  return insert('teams', { name: `${name} ${crypto.randomUUID().slice(0, 8)}`, description: 'test', mailing_address: '1 Test Street\nLos Angeles, CA 90001', member_count: 1, status: 'active' })
}

export async function verifyDomain(teamId: number, domain: string): Promise<number> {
  return insert('sender_domains', { team_id: teamId, domain, status: 'verified', selector: 'commshq', verified_at: now() })
}

export async function setAllowance(teamId: number, key: 'emails' | 'sms_segments' | 'ai_generations' | 'contacts', included: number | null, quantity = 0): Promise<void> {
  const at = new Date()
  const start = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), 1)).toISOString()
  const end = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 1)).toISOString()
  await sqlRun('DELETE FROM usage_meters WHERE team_id = ? AND key = ?', [teamId, key])
  await insert('usage_meters', { team_id: teamId, key, quantity, included_quantity: included, period_start: start, period_end: end })
}

export async function used(teamId: number, key: 'emails' | 'sms_segments' | 'ai_generations' | 'contacts'): Promise<number> {
  return Number((await one('SELECT quantity FROM usage_meters WHERE team_id = ? AND key = ?', [teamId, key])).quantity)
}

export async function addContact(teamId: number, input: { email?: string, phone?: string, consent?: boolean, properties?: unknown }): Promise<number> {
  const id = await insert('contacts', { team_id: teamId, email: input.email ?? null, phone: input.phone ?? null, status: 'active', source: 'test', properties: JSON.stringify(input.properties ?? {}) })
  if (input.consent !== false) {
    for (const [channel, recipient] of [['email', input.email], ['sms', input.phone]] as const) {
      if (recipient)
        await addConsent(teamId, channel, normalizedRecipient(channel, recipient), 'confirmed')
    }
  }
  return id
}

export async function addConsent(teamId: number, channel: 'email' | 'sms', recipient: string, action: string, occurredAt = now(-60_000)): Promise<void> {
  await insert('consent_events', { team_id: teamId, channel, recipient, action, purpose: 'marketing', source: 'test', policy_version: '1.0', idempotency_key: crypto.randomUUID(), occurred_at: occurredAt })
}

export interface SentMail { to: string, subject: string, html: string, text: string, headers: Record<string, string>, envelopeFrom?: string, from: { name: string, address: string } }

export interface FakeMailServer { sent: SentMail[], answer: (message: SentMail) => { success: boolean, message?: string }, restore: () => void }

/** Stand in for the mail server. `answer` decides what it says to each message. */
export function fakeMailServer(): FakeMailServer {
  const real = mail.send
  const server: FakeMailServer = {
    sent: [],
    answer: () => ({ success: true }),
    restore: () => { mail.send = real },
  }
  mail.send = (async (raw: any) => {
    const message = { ...raw, to: raw.to[0] } as SentMail
    const result = server.answer(message)
    if (result.success)
      server.sent.push(message)
    return { ...result, message: result.message ?? 'ok', provider: 'test', messageId: result.success ? `m-${crypto.randomUUID()}` : undefined }
  }) as unknown as typeof mail.send
  return server
}

export interface FakeTwilio { sent: Array<{ to: string, body: string, callback: string | null }>, answer: (to: string) => { status: number, body: unknown }, restore: () => void }

/** Stand in for Twilio, at the HTTP request its driver makes. */
export function fakeTwilio(): FakeTwilio {
  const realFetch = globalThis.fetch
  const drivers = (config.sms as any).drivers
  const realTwilio = drivers.twilio
  drivers.twilio = { ...realTwilio, accountSid: 'ACtest', authToken: 'test-token', from: '+15005550006', messagingServiceSid: '' }
  const twilio: FakeTwilio = {
    sent: [],
    answer: () => ({ status: 201, body: { sid: `SM${crypto.randomUUID().replaceAll('-', '')}`, status: 'queued' } }),
    restore: () => {
      globalThis.fetch = realFetch
      drivers.twilio = realTwilio
    },
  }
  globalThis.fetch = (async (input: any, init: any) => {
    const url = String(input?.url ?? input)
    if (!url.includes('api.twilio.com'))
      throw new Error(`Unexpected request to ${url}`)
    const form = new URLSearchParams(String(init?.body ?? ''))
    const to = String(form.get('To'))
    const { status, body } = twilio.answer(to)
    if (status < 300)
      twilio.sent.push({ to, body: String(form.get('Body')), callback: form.get('StatusCallback') })
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
  }) as typeof fetch
  return twilio
}
