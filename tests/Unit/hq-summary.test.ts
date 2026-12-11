import { describe, expect, it } from 'bun:test'
import { handleCommsSummaryRequest } from '../../app/Hq/summary'

describe('GET /api/v1/summary', () => {
  it('refuses missing or invalid read keys', async () => {
    const res = await handleCommsSummaryRequest(new Headers({ authorization: 'Bearer bad' }), {
      authenticateReadKey: async () => null,
      loadSummary: async () => { throw new Error('should not load') },
    })
    expect(res.status).toBe(401)
  })

  it('returns delivery summary, domains, and recent sends for the authenticated team', async () => {
    let seenTeam = 0
    const res = await handleCommsSummaryRequest(new Headers({ authorization: 'Bearer chq_read_ok' }), {
      authenticateReadKey: async (key) => key === 'chq_read_ok' ? { owner: '1', project: 'app-1' } : null,
      loadSummary: async (teamId) => {
        seenTeam = teamId
        return {
          sent: 480,
          delivered: 472,
          bounced: 3,
          suppressed: 5,
          contacts: 1200,
          activeContacts: 1140,
          deliveryRate: 98.3,
          bounceRate: 0.6,
          domains: [{ domain: 'stacksjs.com', status: 'verified', verifiedAt: '2026-12-04T20:00:00.000Z', lastCheckedAt: '2026-12-04T20:00:00.000Z' }],
          recentSends: [],
          timeseries: [],
        }
      },
    })

    expect(res.status).toBe(200)
    expect(seenTeam).toBe(1)
    const body = await res.json() as any
    expect(body.sent).toBe(480)
    expect(body.deliveryRate).toBe(98.3)
    expect(body.domains[0].domain).toBe('stacksjs.com')
  })
})
