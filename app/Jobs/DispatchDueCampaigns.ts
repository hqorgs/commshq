import { Job } from '@stacksjs/queue'
import { iso } from '../Support/campaignDelivery'
import { sqlRun } from '../Support/sqlRun'
import DispatchCampaign from './DispatchCampaign'

/** A campaign being worked on is touched with every message. Quiet for this long, nothing is working on it. */
const QUIET_MS = 3 * 60_000

/**
 * Hand campaigns to the sender when there is something for it to do: ones
 * whose time has come, ones waiting out a night or a retry, and ones whose
 * job was lost with the worker that had it.
 */
export default new Job({
  name: 'DispatchDueCampaigns', description: 'Queues campaigns that are due, waiting or stalled', queue: 'scheduler', tries: 3, backoff: [15, 60],
  async handle() {
    const now = iso()
    const due = await sqlRun(
      `SELECT id, team_id FROM campaigns
        WHERE team_id IS NOT NULL AND (
          (status = ? AND scheduled_at <= ?)
          OR (status = ? AND updated_at < ? AND (resume_at IS NULL OR resume_at <= ?))
        ) ORDER BY id LIMIT 100`,
      ['scheduled', now, 'sending', iso(Date.now() - QUIET_MS), now],
    )
    for (const campaign of due)
      await DispatchCampaign.dispatch({ campaignId: Number(campaign.id), teamId: Number(campaign.team_id) })
    return { queued: due.length }
  },
})
