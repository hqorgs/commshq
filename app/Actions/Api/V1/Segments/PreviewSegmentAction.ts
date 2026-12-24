import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { readTeamRules, segmentPeople } from '../../../../Support/segments'
import { teamWriter } from '../../../../Support/teamWriter'

/** Who some rules find, before they are saved. A POST because the rules are in the body; nothing is stored. */
export default new Action({
  name: 'Preview Segment',
  description: 'Counts the contacts some rules match, and names the newest few',
  method: 'POST',

  async handle(request: RequestInstance) {
    const writer = await teamWriter(request)
    if (writer instanceof Response) return writer
    const read = await readTeamRules(writer.teamId, request.get('rules'))
    if (!read.ok) return response.json({ error: read.error }, 422)
    return response.json({ data: await segmentPeople(writer.teamId, { match: request.get('match_type') === 'any' ? 'any' : 'all', rules: read.rules }, 5) })
  },
})
