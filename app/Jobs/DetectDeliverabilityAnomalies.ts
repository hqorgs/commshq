import { log } from '@stacksjs/logging'
import { Job } from '@stacksjs/queue'
import { sqlRun } from '../Support/sqlRun'

export default new Job({
  name: 'DetectDeliverabilityAnomalies',
  description: 'Monitors per-team bounce and spam complaint spikes over the past hour and logs actionable deliverability warnings',
  queue: 'scheduler',
  tries: 2,
  backoff: [60],

  async handle() {
    const since = new Date(Date.now() - 3_600_000).toISOString()
    const rows = await sqlRun(
      `SELECT team_id,
              SUM(CASE WHEN event_type = 'delivered' THEN 1 ELSE 0 END) AS delivered,
              SUM(CASE WHEN event_type = 'bounce' THEN 1 ELSE 0 END) AS bounces,
              SUM(CASE WHEN event_type = 'spamreport' THEN 1 ELSE 0 END) AS complaints
         FROM message_events
        WHERE occurred_at >= ?
        GROUP BY team_id`,
      [since],
    )
    let flagged = 0
    for (const r of rows) {
      const delivered = Number(r.delivered ?? 0)
      const bounces = Number(r.bounces ?? 0)
      const complaints = Number(r.complaints ?? 0)
      const attempts = delivered + bounces
      if (attempts < 20) continue
      const bounceRate = (bounces / attempts) * 100
      const complaintRate = (complaints / Math.max(1, delivered)) * 100
      if (bounceRate >= 5 || complaintRate >= 0.1) {
        flagged++
        log.warn(`[commshq:deliverability] team ${r.team_id} anomaly: bounce=${bounceRate.toFixed(2)}% complaint=${complaintRate.toFixed(3)}%`)
      }
    }
    return { inspected: rows.length, flagged }
  },
})
