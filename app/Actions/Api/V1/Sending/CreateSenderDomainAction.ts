import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import { isUniqueViolation } from '@stacksjs/orm'
import { claimDomain } from '../../../../Hq/apps'
import { sqlAppStore } from '../../../../Hq/service'
import AuditEvent from '../../../../Models/AuditEvent'
import { activeTeam } from '../../../../Support/activeTeam'
import { canManageSending, normalizeDomain } from '../../../../Support/senderDomains'

async function audit(teamId: number, userId: number, action: string, subjectType: string, subjectId: number, metadata: Record<string, unknown>): Promise<void> {
  await AuditEvent.forceCreate({ team_id: teamId, user_id: userId, action, subjectType, subjectId: String(subjectId), metadata: JSON.stringify(metadata), occurredAt: new Date().toISOString() })
}

/**
 * Add a sending domain, always as `pending`.
 *
 * The only field read from the request is the domain. Status, the token, the
 * signing key and the records are decided by `claimDomain`, so there is no
 * body that creates a verified domain; that takes `VerifySenderDomainAction`
 * seeing the record in DNS.
 */
export default new Action({
  name: 'Create Sender Domain',
  description: 'Registers a sending domain as pending and issues its DNS records',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageSending(membership?.role)) return response.json({ error: 'Sending setup requires an admin or owner role' }, 403)

    const domain = normalizeDomain(request.get('domain'))
    if (!domain) return response.json({ error: 'domain must be a hostname such as mail.example.com' }, 422)

    if (await sqlAppStore.findDomain(teamId, domain))
      return response.json({ error: 'This workspace already has that domain' }, 409)

    try {
      const row = await claimDomain(sqlAppStore, teamId, domain)
      await audit(teamId, Number(user.id), 'sender_domain.created', 'SenderDomain', row.id, { domain })
      return response.json({ data: { id: row.id, domain, status: row.status, dns_records: row.dnsRecords, dkim_verified_at: null, verified_at: null, last_checked_at: null, created_at: new Date().toISOString() } }, 201)
    }
    catch (error) {
      // Added twice at once: the other one has it.
      if (isUniqueViolation(error))
        return response.json({ error: 'This workspace already has that domain' }, 409)
      throw error
    }
  },
})
