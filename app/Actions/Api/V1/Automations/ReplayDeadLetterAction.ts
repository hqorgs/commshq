import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { job } from '@stacksjs/queue'
import { response } from '@stacksjs/router'
import AuditEvent from '../../../../Models/AuditEvent'
import { activeTeam } from '../../../../Support/activeTeam'
import { sqlRun } from '../../../../Support/sqlRun'
import { canEditWorkspace } from '../../../../Support/workspaceSettings'

/**
 * Decide about a message an automation gave up on: send it again, or skip it
 * and let the person's journey go on.
 *
 * Skipping is the answer for a message that may have arrived already.
 */
export default new Action({
  name: 'Replay Automation Dead Letter',
  description: 'Sends a failed automation message again, or skips it, and continues the run',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const user = await request.user()
    if (!membership || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canEditWorkspace(membership.role)) return response.json({ error: 'Deciding about a failed message requires an admin or owner role' }, 403)
    const decision = String(request.get('decision') ?? '')
    if (!['send', 'skip'].includes(decision)) return response.json({ error: 'decision must be send or skip' }, 422)

    const { teamId } = membership
    const id = Number(request.getParam('id'))
    const now = new Date().toISOString()
    // Claimed in one statement, so two people deciding at once is one decision.
    const letter = (await sqlRun(
      'UPDATE automation_dead_letters SET status = ?, recovered_by = ?, recovered_at = ?, updated_at = ? WHERE id = ? AND team_id = ? AND status = ? RETURNING automation_run_id, automation_step_run_id, node_id',
      ['recovered', Number(user.id), now, now, Number.isSafeInteger(id) ? id : 0, teamId, 'open'],
    ))[0]
    if (!letter) return response.json({ error: 'That failed message was not found, or has been decided about' }, 404)

    const runId = Number(letter.automation_run_id)
    await sqlRun(
      'UPDATE automation_step_runs SET status = ?, attempt = 1, error = NULL, available_at = NULL, started_at = ?, completed_at = ?, updated_at = ? WHERE id = ? AND team_id = ?',
      [decision === 'send' ? 'queued' : 'completed', now, decision === 'send' ? null : now, now, Number(letter.automation_step_run_id), teamId],
    )
    await sqlRun('UPDATE automation_runs SET status = ?, error = NULL, finished_at = NULL, updated_at = ? WHERE id = ? AND team_id = ? AND status = ?', ['queued', now, runId, teamId, 'failed'])
    await job('ProcessAutomationRun', { runId, teamId }).onQueue('automations').dispatch()

    await AuditEvent.forceCreate({
      team_id: teamId,
      user_id: Number(user.id),
      action: decision === 'send' ? 'automation.message_resent' : 'automation.message_skipped',
      subjectType: 'AutomationRun',
      subjectId: String(runId),
      metadata: JSON.stringify({ deadLetterId: id, step: String(letter.node_id) }),
      occurredAt: now,
    })
    return response.json({ data: { id, status: 'recovered', decision } })
  },
})
