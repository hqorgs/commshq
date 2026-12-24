import type { ConsentAction } from './consentLedger'

export interface ConsentRecord {
  action: ConsentAction | string
  occurredAt: string | Date
}

export interface SuppressionRecord {
  liftedAt?: string | Date | null
}

/**
 * Whether an address may be written to, from its suppression and its consent
 * history: not suppressed, and the last decision made about it was a yes.
 *
 * `requested` is not a decision. It records that somebody typed the address
 * into a double opt-in form, which anyone can do to an address that is
 * already subscribed, so it neither grants nor takes away.
 */
export function canDeliver(suppression: SuppressionRecord | null, consentEvents: ConsentRecord[]): boolean {
  if (suppression && !suppression.liftedAt) return false

  const latest = consentEvents
    .filter(event => event.action !== 'requested')
    .toSorted((left, right) => new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime())
    .at(0)

  return latest?.action === 'granted' || latest?.action === 'confirmed'
}

/**
 * A phone number as `+` and digits, the form Twilio reports a sender in and
 * the only one a consent or an opt-out can be matched by. A bare national
 * number is read as one of `countryCode`. Undefined when it cannot be one.
 */
export function normalizePhone(value: unknown, countryCode = '1'): string | undefined {
  const text = String(value ?? '').trim()
  const digits = text.replace(/\D/g, '')
  if (!digits || /[a-z]/i.test(text))
    return undefined
  const full = text.startsWith('+')
    ? digits
    : text.startsWith('00')
      ? digits.slice(2)
      : countryCode === '1' && digits.length === 11 && digits.startsWith('1')
        ? digits
        : `${countryCode}${digits.replace(/^0/, '')}`
  return /^[1-9]\d{7,14}$/.test(full) ? `+${full}` : undefined
}

/** An address in the one form it is stored and compared in. Empty when it is not one. */
export function normalizedRecipient(channel: 'email' | 'sms', recipient: string): string {
  return channel === 'sms' ? normalizePhone(recipient) ?? '' : recipient.trim().toLowerCase()
}
