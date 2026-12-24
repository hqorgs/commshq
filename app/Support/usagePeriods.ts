/**
 * A workspace's allowance, month by month.
 *
 * `usage_meters` holds one row for a meter and a period, and the only thing
 * that ever wrote one was the owner seeder, for the month it ran in. Nothing
 * opened the next month. A send that asks for the open period then found none
 * and was refused, and a send that asked for the latest row kept counting
 * against a month long past, so an allowance that is "per month" was never
 * given back.
 *
 * `ensureOpenMeters` is the missing step, taken wherever a meter is about to
 * be read: a meter with no row covering now is given one for this calendar
 * month (UTC). What the workspace is allowed carries forward from its most
 * recent row, so a plan set once stays set. What it has used carries forward
 * only for the meters that count a stock (contacts held, domains added): a
 * month's emails, SMS segments and AI generations start again at nothing. A
 * workspace with no rows at all starts on the free plan.
 */

/** Run a statement written with `?` placeholders and answer its rows. See `sqlRun.ts`. */
export type MeterSqlRun = (sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>

export const METER_KEYS = ['contacts', 'emails', 'sms_segments', 'ai_generations', 'custom_domains'] as const
export type MeterKey = typeof METER_KEYS[number]

/** What a workspace is allowed of each meter. `null` is no limit. */
export type MeterAllowances = Record<MeterKey, number | null>

/** Meters that count what a workspace holds, which a new month does not empty. */
const STOCK_METERS: ReadonlySet<MeterKey> = new Set<MeterKey>(['contacts', 'custom_domains'])

/** The plan limits a meter row is made from. The shape of `limits.<plan>` in config/saas.ts. */
export interface PlanMeterLimits {
  contacts: number | null
  emailsPerMonth: number | null
  customDomains: number | null
  aiGenerations: number | null
  sms: boolean
}

/** A plan's limits as meter allowances. A plan without SMS has an SMS allowance of nothing, not of no limit. */
export function meterAllowances(limits: PlanMeterLimits): MeterAllowances {
  return {
    contacts: limits.contacts,
    emails: limits.emailsPerMonth,
    sms_segments: limits.sms ? null : 0,
    ai_generations: limits.aiGenerations,
    custom_domains: limits.customDomains,
  }
}

let freePlan: MeterAllowances | undefined

/** The free plan's allowances, from config/saas.ts. */
export async function freeMeterAllowances(): Promise<MeterAllowances> {
  if (!freePlan) {
    const saas = (await import('../../config/saas')).default
    freePlan = meterAllowances(saas.limits.free)
  }
  return freePlan
}

/** The calendar month, in UTC, that holds a moment: its first instant and the next month's. */
export function monthOf(at: Date): { start: string, end: string } {
  return {
    start: new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), 1)).toISOString(),
    end: new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 1)).toISOString(),
  }
}

/** Teams already seen to have every meter open this month, by the function that runs their statements. */
const settled = new WeakMap<MeterSqlRun, Set<string>>()

export interface EnsureOpenMetersOptions {
  now?: Date
  /** What a workspace with no earlier row of a meter is allowed. Defaults to the free plan. */
  allowances?: MeterAllowances
}

/**
 * Make sure every meter of a team has a row covering now.
 *
 * Safe to call from two requests at once: a row is added only where the
 * unique index on team, meter and period start has none, so the second caller
 * adds nothing. Once a team's month is seen to be whole it costs nothing more
 * in this process.
 */
export async function ensureOpenMeters(run: MeterSqlRun, teamId: number, options: EnsureOpenMetersOptions = {}): Promise<void> {
  const at = options.now ?? new Date()
  const { start, end } = monthOf(at)
  const seen = settled.get(run) ?? new Set<string>()
  settled.set(run, seen)
  const mark = `${teamId}:${start}`
  if (seen.has(mark))
    return

  const moment = at.toISOString()
  const open = await run('SELECT key FROM usage_meters WHERE team_id = ? AND period_start <= ? AND period_end > ?', [teamId, moment, moment])
  const have = new Set(open.map(row => String(row.key)))
  const missing = METER_KEYS.filter(key => !have.has(key))

  if (missing.length > 0) {
    const allowances = options.allowances ?? await freeMeterAllowances()
    for (const key of missing) {
      const last = (await run('SELECT quantity, included_quantity FROM usage_meters WHERE team_id = ? AND key = ? ORDER BY period_start DESC LIMIT 1', [teamId, key]))[0]
      const included = last
        ? (last.included_quantity === null || last.included_quantity === undefined ? null : Number(last.included_quantity))
        : allowances[key]
      const quantity = last && STOCK_METERS.has(key) ? Number(last.quantity || 0) : 0
      await run(
        'INSERT INTO usage_meters (uuid, team_id, key, quantity, included_quantity, period_start, period_end, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (team_id, key, period_start) DO NOTHING',
        [crypto.randomUUID(), teamId, key, quantity, included, start, end, moment, moment],
      )
    }
  }

  seen.add(mark)
}

/** The row a meter counts against at this moment. */
const OPEN_METER = 'team_id = ? AND key = ? AND period_start <= ? AND period_end > ?'

/**
 * Count `quantity` against a team's meter if it fits, in one statement, so
 * two sends at once cannot both take the last of an allowance. False when it
 * does not fit.
 */
export async function reserveMeter(run: MeterSqlRun, teamId: number, meter: MeterKey, quantity: number): Promise<boolean> {
  // A month nobody has sent in yet is opened by the first send in it.
  await ensureOpenMeters(run, teamId)
  const at = new Date().toISOString()
  const rows = await run(
    `UPDATE usage_meters SET quantity = quantity + ?, updated_at = ? WHERE ${OPEN_METER} AND (included_quantity IS NULL OR quantity + ? <= included_quantity) RETURNING id`,
    [quantity, at, teamId, meter, at, at, quantity],
  )
  return rows.length > 0
}

/** How much of a meter is left this month. `null` is no limit. */
export async function meterRemaining(run: MeterSqlRun, teamId: number, meter: MeterKey): Promise<number | null> {
  await ensureOpenMeters(run, teamId)
  const at = new Date().toISOString()
  const row = (await run(`SELECT quantity, included_quantity FROM usage_meters WHERE ${OPEN_METER}`, [teamId, meter, at, at]))[0]
  if (!row)
    return 0
  return row.included_quantity === null || row.included_quantity === undefined ? null : Math.max(0, Number(row.included_quantity) - Number(row.quantity))
}

/** Give back what was reserved for something that was never sent. */
export async function releaseMeter(run: MeterSqlRun, teamId: number, meter: MeterKey, quantity: number): Promise<void> {
  const at = new Date().toISOString()
  await run(`UPDATE usage_meters SET quantity = CASE WHEN quantity >= ? THEN quantity - ? ELSE 0 END, updated_at = ? WHERE ${OPEN_METER}`, [quantity, quantity, at, teamId, meter, at, at])
}

/**
 * Set the contacts meter to how many contacts the workspace holds.
 *
 * Contacts come and go through a form, the dashboard, an import, a store and
 * the API. Counting them where they are read cannot drift the way adding one
 * in each of those places did: only the API's was ever added.
 */
export async function countContacts(run: MeterSqlRun, teamId: number): Promise<void> {
  const at = new Date().toISOString()
  await run(
    `UPDATE usage_meters SET quantity = (SELECT COUNT(*) FROM contacts WHERE contacts.team_id = ? AND contacts.status <> ?), updated_at = ? WHERE ${OPEN_METER}`,
    [teamId, 'archived', at, teamId, 'contacts', at, at],
  )
}

/** Every meter of a team, open and current, on this app's own database. Called before they are shown. */
export async function ensureOpenMetersNow(teamId: number): Promise<void> {
  const { sqlRun } = await import('./sqlRun')
  await ensureOpenMeters(sqlRun, teamId)
  await countContacts(sqlRun, teamId)
}
