/**
 * Fixed-capacity sending cluster plans, 24-hour capacity boost SKUs,
 * dedicated/shared IP add-ons, outbound retention pricing options,
 * and planned-send capacity assessment.
 *
 * Clusters are sized strictly by peak hourly and rolling 24-hour throughput:
 * hitting a cap refuses sends with `429 throttled` (or SMTP `451 4.7.0`)
 * rather than billing unexpected per-email overages.
 */

export type ClusterPlanId = 'nano' | 'micro' | 'small' | 'medium' | 'large' | 'xl' | 'burst' | 'enterprise'

export interface ClusterPlanSpec {
  id: ClusterPlanId
  label: string
  monthlyPriceCents: number
  emailsPerHour: number
  emailsPerDay: number
  apiCreatable: boolean
}

export const CLUSTER_PLANS: Record<ClusterPlanId, ClusterPlanSpec> = {
  nano: { id: 'nano', label: 'Nano', monthlyPriceCents: 400, emailsPerHour: 250, emailsPerDay: 1_500, apiCreatable: true },
  micro: { id: 'micro', label: 'Micro', monthlyPriceCents: 1200, emailsPerHour: 5_000, emailsPerDay: 30_000, apiCreatable: true },
  small: { id: 'small', label: 'Small', monthlyPriceCents: 3900, emailsPerHour: 50_000, emailsPerDay: 300_000, apiCreatable: true },
  medium: { id: 'medium', label: 'Medium', monthlyPriceCents: 7900, emailsPerHour: 125_000, emailsPerDay: 750_000, apiCreatable: true },
  large: { id: 'large', label: 'Large', monthlyPriceCents: 22900, emailsPerHour: 250_000, emailsPerDay: 1_500_000, apiCreatable: true },
  xl: { id: 'xl', label: 'XL', monthlyPriceCents: 44900, emailsPerHour: 500_000, emailsPerDay: 3_000_000, apiCreatable: true },
  burst: { id: 'burst', label: 'Burst', monthlyPriceCents: 79900, emailsPerHour: 1_000_000, emailsPerDay: 6_000_000, apiCreatable: false },
  enterprise: { id: 'enterprise', label: 'Enterprise', monthlyPriceCents: 149900, emailsPerHour: 2_500_000, emailsPerDay: 15_000_000, apiCreatable: false },
}

export const IP_ADDON_PRICING = {
  /** Flat monthly price forever with no 3-month promotional cliff. */
  dedicatedIpMonthlyCents: 1900,
  extraSharedIpMonthlyCents: 900,
  inboxStorageFreeGb: 5,
  inboxStoragePerGbCents: 25,
} as const

export interface BoostSkuSpec {
  sku: string
  fromPlan: ClusterPlanId
  toPlan: ClusterPlanId
  emailsPerHour: number
  emailsPerDay: number
  priceCents: number
}

export const CLUSTER_BOOST_SKUS: readonly BoostSkuSpec[] = [
  { sku: 'nano_to_micro', fromPlan: 'nano', toPlan: 'micro', emailsPerHour: 5_000, emailsPerDay: 30_000, priceCents: 200 },
  { sku: 'micro_to_small', fromPlan: 'micro', toPlan: 'small', emailsPerHour: 50_000, emailsPerDay: 300_000, priceCents: 700 },
  { sku: 'small_to_medium', fromPlan: 'small', toPlan: 'medium', emailsPerHour: 125_000, emailsPerDay: 750_000, priceCents: 1400 },
  { sku: 'small_to_large', fromPlan: 'small', toPlan: 'large', emailsPerHour: 250_000, emailsPerDay: 1_500_000, priceCents: 2900 },
  { sku: 'medium_to_large', fromPlan: 'medium', toPlan: 'large', emailsPerHour: 250_000, emailsPerDay: 1_500_000, priceCents: 1900 },
  { sku: 'large_to_xl', fromPlan: 'large', toPlan: 'xl', emailsPerHour: 500_000, emailsPerDay: 3_000_000, priceCents: 3900 },
] as const

export function findBoostSku(fromPlan: string, targetPlanOrSku: string): BoostSkuSpec | null {
  const from = fromPlan.trim().toLowerCase()
  const needle = targetPlanOrSku.trim().toLowerCase()
  return CLUSTER_BOOST_SKUS.find(b => b.fromPlan === from && (b.sku === needle || b.toPlan === needle)) ?? null
}

export interface OutboundRetentionOption {
  days: number
  price_per_1000_cents: number
}

export const OUTBOUND_RETENTION_OPTIONS: readonly OutboundRetentionOption[] = [
  { days: 0, price_per_1000_cents: 0 },
  { days: 7, price_per_1000_cents: 0 },
  { days: 28, price_per_1000_cents: 4 },
  { days: 45, price_per_1000_cents: 4 },
  { days: 90, price_per_1000_cents: 4 },
  { days: 180, price_per_1000_cents: 8 },
  { days: 365, price_per_1000_cents: 16 },
] as const

export const VALID_RETENTION_DAYS: ReadonlySet<number> = new Set(OUTBOUND_RETENTION_OPTIONS.map(o => o.days))

/** Compute a team's hourly inbound allowance across its active clusters. */
export function computeInboundEmailsPerHour(activeClusterDailyCaps: readonly number[]): number {
  return activeClusterDailyCaps.reduce((sum, daily) => sum + Math.floor(Math.max(0, daily) / 24), 0)
}

export interface PlannedSendAssessment {
  fits_current_plan: boolean
  cluster_emails_per_hour: number
  requested_volume_per_hour: number
  recommended_action: 'ready' | 'buy_boost' | 'upgrade_plan'
  recommended_boost_sku?: string
  recommended_plan?: ClusterPlanId
  summary: string
}

/** Assess whether a cluster's current plan handles a planned send or needs a boost/upgrade. */
export function assessPlannedSend(
  currentPlan: ClusterPlanId,
  volumePerHour: number,
): PlannedSendAssessment {
  const spec = CLUSTER_PLANS[currentPlan] ?? CLUSTER_PLANS.nano
  if (volumePerHour <= spec.emailsPerHour) {
    return {
      fits_current_plan: true,
      cluster_emails_per_hour: spec.emailsPerHour,
      requested_volume_per_hour: volumePerHour,
      recommended_action: 'ready',
      summary: `Your ${spec.label} cluster (${spec.emailsPerHour.toLocaleString()}/hr) covers this planned send without changes.`,
    }
  }

  const boost = CLUSTER_BOOST_SKUS
    .filter(b => b.fromPlan === currentPlan && b.emailsPerHour >= volumePerHour)
    .sort((a, b) => a.emailsPerHour - b.emailsPerHour)[0]

  if (boost) {
    return {
      fits_current_plan: false,
      cluster_emails_per_hour: spec.emailsPerHour,
      requested_volume_per_hour: volumePerHour,
      recommended_action: 'buy_boost',
      recommended_boost_sku: boost.sku,
      recommended_plan: boost.toPlan,
      summary: `Schedule a 24-hour ${boost.toPlan} capacity boost (${boost.emailsPerHour.toLocaleString()}/hr) for this send.`,
    }
  }

  const upgrade = Object.values(CLUSTER_PLANS)
    .filter(p => p.emailsPerHour >= volumePerHour)
    .sort((a, b) => a.emailsPerHour - b.emailsPerHour)[0]

  return {
    fits_current_plan: false,
    cluster_emails_per_hour: spec.emailsPerHour,
    requested_volume_per_hour: volumePerHour,
    recommended_action: 'upgrade_plan',
    ...(upgrade ? { recommended_plan: upgrade.id } : {}),
    summary: upgrade
      ? `Upgrade this cluster to ${upgrade.label} (${upgrade.emailsPerHour.toLocaleString()}/hr) before sending.`
      : 'Contact CommsHQ support to provision an Enterprise dedicated sending cluster for this volume.',
  }
}

/** Daily per-provider warm-up cap for a dedicated IP across its 14-day schedule. */
export function computeWarmupDailyCap(mode: 'standard' | 'slow' | 'fast' | 'manual', dayNumber: number): number | null {
  if (mode === 'manual') return null
  const day = Math.max(1, Math.floor(dayNumber))
  if (day > 14) return null
  const curves: Record<'standard' | 'slow' | 'fast', readonly number[]> = {
    slow: [50, 100, 200, 400, 750, 1_250, 2_000, 3_500, 6_000, 10_000, 16_000, 25_000, 40_000, 65_000],
    standard: [100, 250, 500, 1_000, 2_000, 4_000, 7_500, 12_500, 20_000, 35_000, 55_000, 85_000, 130_000, 200_000],
    fast: [250, 750, 2_000, 5_000, 10_000, 20_000, 35_000, 60_000, 100_000, 160_000, 250_000, 400_000, 600_000, 900_000],
  }
  return curves[mode][day - 1] ?? null
}
