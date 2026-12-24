import type { RequestInstance } from '@stacksjs/types'
import { config } from '@stacksjs/config'
import { smsComplianceReply, verifyTwilioWebhook } from '@stacksjs/sms'
import { publicUrl } from './publicUrl'
import { smsIntent } from './smsConsent'

const complianceOptions = {
  appName: 'CommsHQ',
  helpContact: 'support@commshq.org',
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/** The answer to an inbound text. Empty when Twilio's own opt-out handling has already replied. */
export function twilioComplianceXml(body: string, answered = false): string {
  const reply = answered ? null : smsComplianceReply(smsIntent(body).intent, complianceOptions)
  const message = reply ? `<Message>${escapeXml(reply)}</Message>` : ''
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${message}</Response>`
}

/** The address Twilio was given for a request, which is what it signs: not the one behind the proxy. */
export function signedUrl(requestUrl: string): string {
  const url = new URL(requestUrl)
  return publicUrl(`${url.pathname}${url.search}`)
}

/** The fields of a request from CommsHQ's own Twilio account, or null when it is not signed by it. */
export async function platformTwilioFields(request: RequestInstance): Promise<Record<string, string> | null> {
  const token = String((config.sms as { drivers?: { twilio?: { authToken?: string } } } | undefined)?.drivers?.twilio?.authToken || '')
  if (!token)
    return null
  const source = (request as unknown as Request).bodyUsed ? (request as unknown as Request).clone() : request as unknown as Request
  const raw = await source.text()
  if (raw.length > 64 * 1024)
    return null
  const fields = Object.fromEntries(new URLSearchParams(raw))
  return verifyTwilioWebhook(signedUrl(request.url), fields, request.headers.get('x-twilio-signature') || '', token) ? fields : null
}
