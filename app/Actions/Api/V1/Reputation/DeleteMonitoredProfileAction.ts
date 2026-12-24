import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { db } from '@stacksjs/database'
import { response } from '@stacksjs/router'
import AuditEvent from '../../../../Models/AuditEvent'
import MonitoredProfile from '../../../../Models/MonitoredProfile'
import { activeTeam } from '../../../../Support/activeTeam'
import { canManageReputation } from '../../../../Support/reputationPolicy'

/** Stop monitoring a profile and forget what was collected from it, such as one added under the wrong identifier. */
export default new Action({
  name: 'Delete Monitored Profile',
  description: 'Removes a monitored profile and the mentions collected from it',
  method: 'DELETE',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageReputation(membership?.role)) return response.json({ error: 'Monitoring setup requires an admin or owner role' }, 403)

    const profile = await MonitoredProfile.where('id', Number(request.getParam('id'))).where('team_id', teamId).first()
    if (!profile) return response.json({ error: 'Profile not found' }, 404)

    await db.deleteFrom('reputation_mentions' as any).where('monitored_profile_id' as any, '=', Number(profile.id)).where('team_id' as any, '=', teamId).execute()
    await db.deleteFrom('monitored_profiles' as any).where('id' as any, '=', Number(profile.id)).where('team_id' as any, '=', teamId).execute()
    await AuditEvent.forceCreate({
      team_id: teamId,
      user_id: Number(user.id),
      action: 'monitored_profile.deleted',
      subjectType: 'MonitoredProfile',
      subjectId: String(profile.id),
      metadata: JSON.stringify({ platform: String(profile.platform), externalId: String(profile.externalId) }),
      occurredAt: new Date().toISOString(),
    })
    return response.json({ data: { id: Number(profile.id) } })
  },
})
