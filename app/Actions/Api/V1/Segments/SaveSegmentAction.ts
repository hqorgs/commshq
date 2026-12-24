import type { RequestInstance } from '@stacksjs/types'
import { randomUUID } from 'node:crypto'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { readSegment, segmentPeople, writeRules } from '../../../../Support/segments'
import { sqlRun, sqlTransaction } from '../../../../Support/sqlRun'
import { pathId, teamWriter } from '../../../../Support/teamWriter'

/** Make a segment, or change the one in the path. It is saved whole, with its rules, so it is never half of one and half of another. */
export default new Action({
  name: 'Save Segment',
  description: 'Creates or changes a segment together with its rules',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const { teamId } = writer
    const changing = request.getParam('id') !== undefined && request.getParam('id') !== null
    const existing = changing ? pathId(request) : null
    if (changing && !(existing && (await sqlRun('SELECT id FROM segments WHERE id = ? AND team_id = ?', [existing, teamId]))[0])) return response.json({ error: 'Segment not found' }, 404)

    const read = await readSegment(teamId, request)
    if (!read.ok) return response.json({ error: read.error }, 422)
    const { name, description, match, rules } = read.segment
    const [same] = await sqlRun('SELECT id FROM segments WHERE team_id = ? AND name = ? AND id <> ?', [teamId, name, existing ?? 0])
    if (same) return response.json({ error: 'This workspace already has a segment with that name' }, 409)

    const at = new Date().toISOString()
    const id = await sqlTransaction(async (run) => {
      const [row] = existing
        ? await run('UPDATE segments SET name = ?, description = ?, match_type = ?, updated_at = ? WHERE id = ? AND team_id = ? RETURNING id', [name, description, match, at, existing, teamId])
        : await run('INSERT INTO segments (uuid, team_id, name, description, match_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id', [randomUUID(), teamId, name, description, match, at, at])
      const segmentId = Number(row!.id)
      await writeRules(run, teamId, segmentId, rules)
      return segmentId
    })
    await writer.audit(existing ? 'segment.updated' : 'segment.created', { type: 'Segment', id }, { name, rules: rules.length })
    return response.json({ data: { id, name, description, match_type: match, rules, people: (await segmentPeople(teamId, { match, rules })).count } }, existing ? 200 : 201)
  },
})
