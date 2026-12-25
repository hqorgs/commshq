import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { checkDomain, claimDomain } from '../../../../Hq/apps'
import { lookupTxt, sqlAppStore } from '../../../../Hq/service'
import AuditEvent from '../../../../Models/AuditEvent'
import { activeTeam } from '../../../../Support/activeTeam'
import { canManageSending } from '../../../../Support/senderDomains'
import { checkInput } from '../../../../Support/actionInput'

async function audit(teamId: number, userId: number, action: string, subjectType: string, subjectId: number, metadata: Record<string, unknown>): Promise<void> {
  await AuditEvent.forceCreate({ team_id: teamId, user_id: userId, action, subjectType, subjectId: String(subjectId), metadata: JSON.stringify(metadata), occurredAt: new Date().toISOString() })
}

/**
 * Look the domain's records up in DNS: the one that shows it is this
 * workspace's, which marks it verified, and the key its mail is signed with.
 *
 * The expected value is read from the row, never from the request, so the
 * only way to pass is to publish the record this application issued. When a
 * domain passes, the team's email senders at that domain become verified
 * with it: an address is provable exactly when its domain is.
 *
 * Asked of a domain that is already verified it looks for the key, which may
 * be published later. A miss leaves the domain as it was and records when it was looked for. DNS
 * changes take time to spread, so a miss is the normal first answer.
 */
export default new Action({
  name: 'Verify Sender Domain',
  description: 'Checks DNS for a sending domain and records whether it is verified and signed',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageSending(membership?.role)) return response.json({ error: 'Sending setup requires an admin or owner role' }, 403)

    const path = await checkInput<{ id: number }>({ id: request.getParam('id') }, { id: { validator: 'PositiveId', message: 'Domain id must be a positive integer' } })
    if (!path.ok) return response.json({ error: path.message }, 422)
    const id = path.value.id

    const stored = await sqlAppStore.findDomainById(id)
    if (!stored || stored.teamId !== teamId) return response.json({ error: 'Domain not found' }, 404)

    // Gives a domain added before every domain had a signing key its key.
    const checked = await checkDomain(await claimDomain(sqlAppStore, teamId, stored.domain), { store: sqlAppStore, lookupTxt })
    if (!checked.ok) return response.json({ error: checked.error }, checked.status)

    const verified = checked.row.status === 'verified'
    if (verified && stored.status !== 'verified')
      await audit(teamId, Number(user.id), 'sender_domain.verified', 'SenderDomain', id, { domain: stored.domain })

    return response.json({ data: { id, status: checked.row.status, verified, signed: !!checked.row.dkimVerifiedAt } })
  },
})
