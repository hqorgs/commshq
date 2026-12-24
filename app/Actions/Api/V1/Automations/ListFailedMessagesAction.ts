import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { readRunnableGraph } from '../../../../Support/automationGraph'
import { sqlRun } from '../../../../Support/sqlRun'
import { canEditWorkspace } from '../../../../Support/workspaceSettings'

/** How many are listed at once. Deciding about one makes room for the next. */
const LISTED = 50

/**
 * The automation messages that could not be sent and wait for somebody to
 * decide: send again, or skip and let the person go on to the next step.
 *
 * Left out are those there is nothing to decide about: the automation was
 * archived, or the person has been erased.
 */
export default new Action({
  name: 'List Failed Messages',
  description: 'Returns the active workspace\'s automation messages that wait for a decision',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    if (!membership?.teamId) return response.json({ error: 'Active team required' }, 403)
    const { teamId } = membership

    const waiting = `FROM automation_dead_letters d
      JOIN automations a ON a.id = d.automation_id AND a.team_id = d.team_id
      JOIN automation_runs r ON r.id = d.automation_run_id AND r.team_id = d.team_id
      JOIN contacts c ON CAST(c.id AS TEXT) = r.subject_id AND c.team_id = d.team_id
      WHERE d.team_id = ? AND CAST(d.status AS TEXT) = 'open' AND r.subject_type = 'contact' AND CAST(a.status AS TEXT) <> 'archived'`
    const [rows, counted] = await Promise.all([
      sqlRun(`SELECT d.id, d.node_id, d.error_class, d.error_message, d.created_at, a.name, c.email, c.phone,
        (SELECT v.graph FROM automation_versions v WHERE v.automation_id = d.automation_id AND v.team_id = d.team_id AND v.version = r.version) AS graph
        ${waiting} ORDER BY d.id DESC LIMIT ${LISTED}`, [teamId]),
      sqlRun(`SELECT COUNT(*) AS n ${waiting}`, [teamId]),
    ])

    const data = rows.map((row) => {
      const step = readRunnableGraph(row.graph).graph?.steps.find(item => item.id === row.node_id)
      const text = step?.type === 'send_sms'
      return {
        id: Number(row.id),
        automation: String(row.name),
        channel: text ? 'sms' : 'email',
        subject: step?.type === 'send_email' ? step.config.subject : null,
        to: String((text ? row.phone : row.email) ?? ''),
        reason: String(row.error_class),
        detail: String(row.error_message),
        failed_at: new Date(row.created_at as string).toISOString(),
      }
    })
    return response.json({ data, total: Number(counted[0]?.n) || 0, can_decide: canEditWorkspace(membership.role) })
  },
})
