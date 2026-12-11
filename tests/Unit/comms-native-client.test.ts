import { describe, expect, it } from 'bun:test'
import {
  fetchCommsDashboard,
  formatCount,
  maskCommsKey,
  normalizeCommsHost,
  parseUsageMeters,
  verifyAndSaveKey,
} from '../../resources/native/comms-client'

describe('CommsHQ native client', () => {
  it('normalizes hosts and masks keys', () => {
    expect(normalizeCommsHost('commshq.org')).toBe('https://commshq.org')
    expect(normalizeCommsHost('https://mail.example.com/path')).toBe('https://mail.example.com')
    expect(maskCommsKey('chq_read_1234567890abcd')).toBe('chq_read_1...abcd')
    expect(formatCount(1500)).toBe('1.5k')
  })

  it('verifies read keys and fetches dashboard summary and usage', async () => {
    const fetcher = (async (input: string | URL | Request) => {
      const url = String(input)
      if (url.endsWith('/api/v1/usage')) {
        return Response.json({
          meters: [{ label: 'Emails', used: 420, limit: 10000 }],
        })
      }
      if (url.endsWith('/api/v1/summary')) {
        return Response.json({
          sent: 420,
          delivered: 416,
          bounced: 4,
          suppressed: 1,
          contacts: 1200,
          activeContacts: 1180,
          deliveryRate: 99.0,
          bounceRate: 1.0,
          domains: [{ domain: 'commshq.org', status: 'verified' }],
          recentSends: [{ id: '1', from: 'hello@commshq.org', subject: 'Welcome', status: 'delivered', recipientCount: 42 }],
        })
      }
      return new Response('Not found', { status: 404 })
    }) as typeof fetch

    const saved = await verifyAndSaveKey('https://commshq.org', 'chq_read_testkey12345', 'Prod', fetcher)
    expect(saved.profile.url).toBe('https://commshq.org')
    expect(saved.usage).toEqual([{ label: 'Emails', used: 420, limit: 10000, unit: undefined }])

    const dash = await fetchCommsDashboard(saved.profile, fetcher)
    expect(dash.summary.deliveryRate).toBe(99)
    expect(dash.summary.domains[0]?.domain).toBe('commshq.org')
    expect(parseUsageMeters({ usage: { emails_sent: { used: 5, limit: 100 } } })[0]?.used).toBe(5)
  })
})
