import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { answerNames, segmentDefinitions, segmentPeople } from '../../../../Support/segments'
import { sqlRun } from '../../../../Support/sqlRun'
import { isReadOnlyRole } from '../../../../Support/teamAccess'

/** Segments by name, each with its rules and how many people are in it now. */
export default new Action({
  name: 'List Segments',
  description: 'The workspace\'s segments, with their rules and their size at this moment',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId
    if (!teamId) return response.json({ error: 'Active team required' }, 403)
    const page = Math.max(1, Math.trunc(Number(request.get('page')) || 1))
    const perPage = Math.min(100, Math.max(1, Math.trunc(Number(request.get('per_page')) || 25)))
    const [rows, count, answers] = await Promise.all([
      sqlRun('SELECT id, uuid, name, description, match_type, created_at, updated_at FROM segments WHERE team_id = ? ORDER BY name, id LIMIT ? OFFSET ?', [teamId, perPage, (page - 1) * perPage]),
      sqlRun('SELECT COUNT(*) AS total FROM segments WHERE team_id = ?', [teamId]),
      answerNames(teamId),
    ])
    const definitions = await segmentDefinitions(teamId, rows.map(row => Number(row.id)))
    const data: Record<string, unknown>[] = []
    // One at a time: a page of these at once is a page of counts at once.
    for (const row of rows) {
      const definition = definitions.get(Number(row.id)) ?? null
      data.push({ ...row, id: Number(row.id), rules: definition?.rules ?? [], people: (await segmentPeople(teamId, definition)).count })
    }
    const total = Number(count[0]?.total ?? 0)
    return response.json({ data, page, per_page: perPage, total, has_more_pages: page * perPage < total, answers, can: { write: !isReadOnlyRole(membership.role) } })
  },
})
