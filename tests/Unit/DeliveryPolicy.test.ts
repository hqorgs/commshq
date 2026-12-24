import { describe, expect, it } from 'bun:test'
import { canDeliver, normalizedRecipient, normalizePhone } from '../../app/Support/deliveryPolicy'

describe('delivery policy', () => {
  it('lets the latest consent decision win', () => {
    expect(canDeliver(null, [{ action: 'revoked', occurredAt: '2026-01-01' }, { action: 'confirmed', occurredAt: '2026-02-01' }])).toBe(true)
    expect(canDeliver(null, [{ action: 'confirmed', occurredAt: '2026-01-01' }, { action: 'unsubscribed', occurredAt: '2026-02-01' }])).toBe(false)
  })

  it('keeps an active suppression absolute across re-consent', () => {
    expect(canDeliver({}, [{ action: 'confirmed', occurredAt: '2026-02-01' }])).toBe(false)
  })

  it('reads a request to confirm as no decision either way', () => {
    expect(canDeliver(null, [{ action: 'confirmed', occurredAt: '2026-01-01' }, { action: 'requested', occurredAt: '2026-02-01' }])).toBe(true)
    expect(canDeliver(null, [{ action: 'revoked', occurredAt: '2026-01-01' }, { action: 'requested', occurredAt: '2026-02-01' }])).toBe(false)
    expect(canDeliver(null, [{ action: 'requested', occurredAt: '2026-02-01' }])).toBe(false)
  })

  it('writes a phone number one way, or not at all', () => {
    for (const written of ['4155550184', '(415) 555-0184', '1-415-555-0184', '+1 415 555 0184', '001 415 555 0184'])
      expect(normalizePhone(written)).toBe('+14155550184')
    expect(normalizePhone('+44 20 7946 0958')).toBe('+442079460958')
    expect(normalizePhone('020 7946 0958', '44')).toBe('+442079460958')
    for (const wrong of ['', '12', 'call me', '+0123456789', '4155550184 ext 5'])
      expect(normalizePhone(wrong)).toBeUndefined()
    expect(normalizedRecipient('sms', 'nonsense')).toBe('')
  })

  it('normalizes channel recipients deterministically', () => {
    expect(normalizedRecipient('email', ' Maya@Example.COM ')).toBe('maya@example.com')
    expect(normalizedRecipient('sms', ' +1 (415) 555-0184 ')).toBe('+14155550184')
  })
})
