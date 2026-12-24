import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { response } from '@stacksjs/router'
import AuditEvent from '../../../../Models/AuditEvent'
import MonitoredProfile from '../../../../Models/MonitoredProfile'
import { activeTeam } from '../../../../Support/activeTeam'
import { canManageReputation } from '../../../../Support/reputationPolicy'

/** Pause a profile, or check it again: a paused one, or one that stopped after failing. */
export default new Action({
  name: 'Update Monitored Profile',
  description: 'Pauses, resumes or retries a monitored profile',
  method: 'PATCH',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canManageReputation(membership?.role)) return response.json({ error: 'Monitoring setup requires an admin or owner role' }, 403)

    const status = String(request.get('status') || '')
    if (status !== 'active' && status !== 'paused') return response.json({ error: 'status must be active or paused' }, 422)

    const profile = await MonitoredProfile.where('id', Number(request.getParam('id'))).where('team_id', teamId).first()
    if (!profile) return response.json({ error: 'Profile not found' }, 404)

    const now = new Date().toISOString()
    await MonitoredProfile.forceUpdate(profile.id, status === 'active'
      ? { status, nextPollAt: now, consecutiveFailures: 0, lastError: null }
      : { status, nextPollAt: null })
    await AuditEvent.forceCreate({
      team_id: teamId,
      user_id: Number(user.id),
      action: status === 'active' ? 'monitored_profile.resumed' : 'monitored_profile.paused',
      subjectType: 'MonitoredProfile',
      subjectId: String(profile.id),
      metadata: JSON.stringify({ platform: String(profile.platform), was: String(profile.status) }),
      occurredAt: now,
    })
    return response.json({ data: await MonitoredProfile.where('id', profile.id).where('team_id', teamId).first() })
  },
})
