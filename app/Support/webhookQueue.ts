import { sqlRun } from './sqlRun'

/**
 * Who may work on a stored webhook event, and which events were left behind.
 *
 * An event is worked on by whoever claims it, in one statement, so the queue's
 * own retry and the sweep below can both have it queued and it still runs once.
 */

/** The most times one event is tried. */
export const WEBHOOK_MAX_ATTEMPTS = 5

/** A claim older than this belongs to a worker that died: a job may run two minutes. */
export const WEBHOOK_CLAIM_MS = 10 * 60_000

/** Stored this long ago and never picked up means the queue never got it. */
export const WEBHOOK_UNQUEUED_MS = 5 * 60_000

/** Longer than the job's longest wait between tries, so the sweep only takes what the queue gave up on. */
export const WEBHOOK_FAILED_MS = 20 * 60_000

const ago = (ms: number): string => new Date(Date.now() - ms).toISOString()

/** Take an event to work on. Its attempt number, or null when it is done, spent, or someone else has it. */
export async function claimWebhookEvent(eventId: number, teamId: number): Promise<number | null> {
  const [row] = await sqlRun(`UPDATE webhook_events
    SET status = 'processing', attempts = attempts + 1, error = NULL, updated_at = ?
    WHERE id = ? AND team_id = ? AND attempts < ?
      AND (status IN ('received', 'failed') OR (status = 'processing' AND updated_at < ?))
    RETURNING attempts`, [new Date().toISOString(), eventId, teamId, WEBHOOK_MAX_ATTEMPTS, ago(WEBHOOK_CLAIM_MS)])
  return row ? Number(row.attempts) : null
}

/** Events nothing is going to pick up by itself, oldest first. */
export async function strandedWebhookEvents(limit = 100): Promise<Array<{ eventId: number, teamId: number }>> {
  const rows = await sqlRun(`SELECT id, team_id FROM webhook_events
    WHERE attempts < ? AND (
      (status = 'received' AND updated_at < ?)
      OR (status = 'processing' AND updated_at < ?)
      OR (status = 'failed' AND updated_at < ?)
    )
    ORDER BY id LIMIT ?`, [WEBHOOK_MAX_ATTEMPTS, ago(WEBHOOK_UNQUEUED_MS), ago(WEBHOOK_CLAIM_MS), ago(WEBHOOK_FAILED_MS), limit])
  return rows.map(row => ({ eventId: Number(row.id), teamId: Number(row.team_id) }))
}

/** An event whose last allowed try died part way can never be claimed again: say so instead of leaving it "processing". */
export async function buryDeadWebhookEvents(): Promise<number> {
  const rows = await sqlRun(`UPDATE webhook_events SET status = 'dead_lettered', error = ?, updated_at = ?
    WHERE status = 'processing' AND attempts >= ? AND updated_at < ? RETURNING id`, ['The last try stopped before it finished.', new Date().toISOString(), WEBHOOK_MAX_ATTEMPTS, ago(WEBHOOK_CLAIM_MS)])
  return rows.length
}
