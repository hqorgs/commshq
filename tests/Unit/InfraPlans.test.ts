import { describe, expect, it } from 'bun:test'
import {
  assessPlannedSend,
  CLUSTER_BOOST_SKUS,
  CLUSTER_PLANS,
  findBoostSku,
  IP_ADDON_PRICING,
  OUTBOUND_RETENTION_OPTIONS,
} from '../../app/Infra/plans'

/** Published PostShiba baseline tiers for pricing and throughput parity checks. */
const POSTSHIBA_BASELINES = {
  nano: { monthlyPriceCents: 500, emailsPerHour: 100, emailsPerDay: 600 },
  micro: { monthlyPriceCents: 1500, emailsPerHour: 4_000, emailsPerDay: 24_000 },
  small: { monthlyPriceCents: 4900, emailsPerHour: 40_000, emailsPerDay: 240_000 },
  medium: { monthlyPriceCents: 9900, emailsPerHour: 100_000, emailsPerDay: 600_000 },
  large: { monthlyPriceCents: 29900, emailsPerHour: 200_000, emailsPerDay: 1_200_000 },
  xl: { monthlyPriceCents: 59900, emailsPerHour: 400_000, emailsPerDay: 2_400_000 },
} as const

describe('fixed-capacity sending cluster pricing', () => {
  it('beats PostShiba on both monthly price and throughput across every self-serve tier', () => {
    for (const [id, rival] of Object.entries(POSTSHIBA_BASELINES) as Array<[keyof typeof POSTSHIBA_BASELINES, (typeof POSTSHIBA_BASELINES)[keyof typeof POSTSHIBA_BASELINES]]>) {
      const plan = CLUSTER_PLANS[id]
      expect(plan.monthlyPriceCents).toBeLessThan(rival.monthlyPriceCents)
      expect(plan.emailsPerHour).toBeGreaterThan(rival.emailsPerHour)
      expect(plan.emailsPerDay).toBeGreaterThan(rival.emailsPerDay)
    }
  })

  it('keeps dedicated IPs, extra shared IPs, inbox storage, and 7-day retention strictly below rival rates', () => {
    expect(IP_ADDON_PRICING.dedicatedIpMonthlyCents).toBe(1900)
    expect(IP_ADDON_PRICING.extraSharedIpMonthlyCents).toBeLessThan(1500)
    expect(IP_ADDON_PRICING.inboxStorageFreeGb).toBeGreaterThanOrEqual(5)
    expect(IP_ADDON_PRICING.inboxStoragePerGbCents).toBeLessThan(50)

    const sevenDay = OUTBOUND_RETENTION_OPTIONS.find(opt => opt.days === 7)
    expect(sevenDay?.price_per_1000_cents).toBe(0)
    const ninetyDay = OUTBOUND_RETENTION_OPTIONS.find(opt => opt.days === 90)
    expect(ninetyDay?.price_per_1000_cents).toBeLessThan(6.5)
  })

  it('resolves 24-hour capacity boosts and recommends boosts or upgrades accurately', () => {
    expect(CLUSTER_BOOST_SKUS.length).toBeGreaterThanOrEqual(6)
    expect(findBoostSku('nano', 'micro')?.priceCents).toBe(200)
    expect(findBoostSku('small', 'medium')?.emailsPerHour).toBe(CLUSTER_PLANS.medium.emailsPerHour)

    expect(assessPlannedSend('small', 25_000)).toMatchObject({ fits_current_plan: true, recommended_action: 'ready' })
    expect(assessPlannedSend('small', 100_000)).toMatchObject({ fits_current_plan: false, recommended_action: 'buy_boost', recommended_boost_sku: 'small_to_medium' })
    expect(assessPlannedSend('xl', 1_000_000)).toMatchObject({ fits_current_plan: false, recommended_action: 'upgrade_plan', recommended_plan: 'burst' })
  })
})
