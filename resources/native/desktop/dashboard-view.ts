import type { CommsSummary } from '../comms-client'

export const SECTIONS = ['overview', 'sends', 'domains', 'quotas', 'settings'] as const
export type Section = typeof SECTIONS[number]

export interface DeliveryView {
  value: string
  label: string
  /** Null when there is no rate to draw or compare. */
  percent: number | null
}

/** What the delivery ring says. Without figures, or without mail, there is no rate, and it says so. */
export function deliveryView(summary: CommsSummary | null, loading = false): DeliveryView {
  if (!summary)
    return { value: '-', label: loading ? 'LOADING' : 'NOT LOADED', percent: null }
  if (summary.deliveryRate === null)
    return { value: '-', label: 'NOTHING SENT YET', percent: null }
  // Never rounded up to 100 while something bounced.
  const percent = summary.deliveryRate >= 100 ? 100 : Math.min(99, Math.round(summary.deliveryRate))
  return { value: `${percent}%`, label: percent >= 97 ? 'EXCELLENT' : percent >= 90 ? 'HEALTHY' : 'CHECK BOUNCES', percent }
}

export type StatusTone = 'good' | 'alert' | 'waiting' | 'neutral'

const TONES: Record<string, StatusTone> = {
  delivered: 'good',
  sent: 'good',
  verified: 'good',
  bounced: 'alert',
  bounce: 'alert',
  failed: 'alert',
  rejected: 'alert',
  disabled: 'alert',
  pending: 'waiting',
  sending: 'waiting',
  queued: 'waiting',
}

export function statusTone(status: string | undefined): StatusTone {
  return TONES[String(status ?? '').toLowerCase()] ?? 'neutral'
}

export function statusLabel(status: string | undefined): string {
  const text = String(status ?? '').replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** A meter's bar, 0 to 100, or null for one with no limit to fill. */
export function meterPercent(meter: { used: number, limit: number | null }): number | null {
  if (meter.limit === null)
    return null
  if (meter.limit <= 0)
    return meter.used > 0 ? 100 : 0
  return Math.min(100, Math.round((meter.used / meter.limit) * 100))
}

/**
 * How long to wait before the next automatic refresh: the chosen interval,
 * doubled for each failure in a row, up to 15 minutes.
 */
export function refreshDelay(intervalSec: number, failures: number): number {
  return Math.max(intervalSec, Math.min(900, intervalSec * 2 ** Math.min(failures, 10)))
}

/** The page a `commshq://sends` or `commshq://open/sends` link names. */
export function sectionOfLink(link: string): Section | null {
  const match = /^commshq:\/\/(?:open\/)?([a-z]+)/i.exec(link)
  return SECTIONS.find(section => section === match?.[1]?.toLowerCase()) ?? null
}

/** A server timestamp in the reader's own time, or the fallback. */
export function localTime(value: string | null | undefined, fallback: string): string {
  const at = value ? new Date(value) : null
  return at && !Number.isNaN(at.getTime()) ? at.toLocaleString() : fallback
}
