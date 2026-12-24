import { config } from '@stacksjs/config'
import { publicUrl } from './publicUrl'
import { estimateSmsSegments, isWithinSmsQuietHours, sendSms } from '@stacksjs/sms'

/**
 * Sending a text: when it may go, what it costs, and what became of it.
 * Shared by campaigns and automations.
 */

/** Texts wait for the morning where the reader is. 8pm to 8am unless configured. */
function quietHours(timezone: string): { startHour: number, endHour: number, timezone: string } {
  const configured = (config.sms as { quietHours?: { startHour?: number, endHour?: number } } | undefined)?.quietHours
  return { startHour: Number(configured?.startHour ?? 20), endHour: Number(configured?.endHour ?? 8), timezone }
}

const QUARTER_HOUR = 15 * 60_000

/**
 * The first moment a text may go out where the reader is, or null when it may
 * go now. Stepped a quarter of an hour at a time, the finest offset any
 * timezone has, so daylight saving needs no arithmetic of its own.
 */
export function quietUntil(timezone: string, at: Date = new Date()): Date | null {
  const hours = quietHours(timezone)
  if (!isWithinSmsQuietHours(at, hours))
    return null
  let next = new Date(Math.floor(at.getTime() / QUARTER_HOUR) * QUARTER_HOUR)
  for (let step = 0; step < 96; step++) {
    next = new Date(next.getTime() + QUARTER_HOUR)
    if (!isWithinSmsQuietHours(next, hours))
      return next
  }
  return next
}

export function smsSegments(body: string): number {
  return Math.max(1, estimateSmsSegments(body).segments)
}

/**
 * - `sent`: the provider took it.
 * - `retry`: it did not, for a reason that passes.
 * - `rejected`: it did not, and never will.
 * - `unknown`: the provider may have it. Never sent again on a guess.
 */
export type SmsOutcome = { outcome: 'sent', messageId: string | null } | { outcome: 'retry' | 'rejected' | 'unknown', error: string }

/** `ref` is the public id of the row that records this text, which the carrier's report comes back with. */
export async function sendText(to: string, body: string, ref?: string): Promise<SmsOutcome> {
  const report = ref ? publicUrl(`/api/webhooks/twilio/status?ref=${ref}`) : ''
  // The provider refuses a message whose callback it cannot reach.
  const statusCallback = /^https:\/\/(?!localhost|127\.|[^/]*\.(?:localhost|test)\b)/.test(report) ? report : undefined
  let result: { success?: boolean, messageId?: string, error?: string, outcome?: string, httpStatus?: number } | undefined
  try {
    result = await sendSms({ to, body, ...(statusCallback ? { statusCallback } : {}) } as Parameters<typeof sendSms>[0])
  }
  catch (error) {
    // Thrown before anything was sent: a missing configuration.
    return { outcome: 'retry', error: error instanceof Error ? error.message : String(error) }
  }
  if (result?.success)
    return { outcome: 'sent', messageId: result.messageId ?? null }
  const error = result?.error || 'The SMS provider rejected the message'
  if (result?.outcome === 'unknown')
    return { outcome: 'unknown', error }
  const status = Number(result?.httpStatus ?? 0)
  return { outcome: status >= 400 && status < 500 && status !== 429 && status !== 401 && status !== 403 ? 'rejected' : 'retry', error }
}
