import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { activeTeam } from '../../../../Support/activeTeam'
import { sqlRun } from '../../../../Support/sqlRun'

/**
 * A team's sending domains, with the records each one publishes.
 *
 * Every member may read this: whether a domain is verified explains why a
 * send did or did not go out, which is not an admin-only question. The
 * records are in the answer because none is a secret. They are meant to be
 * published in DNS.
 */
export default new Action({
  name: 'List Sender Domains',
  description: 'Lists the active team sending domains and their DNS records',
  method: 'GET',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)

    const rows = await sqlRun(
      `SELECT d.id, d.domain, d.status, d.dns_records, d.verified_at, d.last_checked_at, d.created_at, k.dkim_verified_at
         FROM sender_domains d LEFT JOIN sender_domain_keys k ON k.sender_domain_id = d.id WHERE d.team_id = ? ORDER BY d.domain ASC`,
      [teamId],
    )

    return response.json({ data: rows })
  },
})
