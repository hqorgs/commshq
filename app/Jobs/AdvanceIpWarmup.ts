import { Job } from '@stacksjs/queue'
import { computeWarmupDailyCap } from '../Infra/plans'
import { sqlRun } from '../Support/sqlRun'

export default new Job({
  name: 'AdvanceIpWarmup',
  description: 'Advances active dedicated IP warmup schedules one day along the 14-day warmup curve',
  queue: 'scheduler',
  tries: 2,
  backoff: [60],

  async handle() {
    const ips = await sqlRun('SELECT id, warmup_day, warmup_mode FROM sending_ips WHERE warmup_enabled = ? AND status = ?', [true, 'assigned'])
    const now = new Date().toISOString()
    let advanced = 0
    for (const ip of ips) {
      const mode = (['standard', 'slow', 'fast', 'manual'].includes(String(ip.warmup_mode)) ? String(ip.warmup_mode) : 'standard') as 'standard' | 'slow' | 'fast' | 'manual'
      const nextDay = Math.min(15, Number(ip.warmup_day ?? 1) + 1)
      const cap = computeWarmupDailyCap(mode, nextDay)
      const stillWarming = cap !== null
      await sqlRun(
        'UPDATE sending_ips SET warmup_day = ?, warmup_daily_cap = ?, warmup_enabled = ?, updated_at = ? WHERE id = ?',
        [nextDay, cap, stillWarming, now, ip.id],
      )
      advanced++
    }
    return { advanced }
  },
})
