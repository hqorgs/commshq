import type { RequestInstance } from '@stacksjs/types'
import { response } from '@stacksjs/router'
import AuditEvent from '../Models/AuditEvent'
import { activeTeam } from './activeTeam'
import { toPositiveId } from '../Validators/PositiveId'

export interface TeamWriter {
  teamId: number
  userId: number
  role: string
  /** Note what was done, for the workspace's own record. */
  audit: (action: string, subject: { type: string, id: number | string | null }, metadata?: Record<string, unknown>) => Promise<void>
}

/** The signed-in person and the workspace they are changing, or the answer for a request that has neither. */
export async function teamWriter(request: RequestInstance): Promise<TeamWriter | Response> {
  const membership = await activeTeam(request)
  const user = await request.user()
  if (!membership?.teamId || !user)
    return response.json({ error: 'Active team required' }, 403)
  const teamId = membership.teamId
  const userId = Number(user.id)
  return {
    teamId,
    userId,
    role: String(membership.role ?? ''),
    async audit(action, subject, metadata = {}) {
      await AuditEvent.forceCreate({
        team_id: teamId,
        user_id: userId,
        action,
        subjectType: subject.type,
        subjectId: subject.id === null ? null : String(subject.id),
        metadata: JSON.stringify(metadata),
        occurredAt: new Date().toISOString(),
      })
    },
  }
}

/** The positive integer in a path segment, or null. */
export function pathId(request: RequestInstance, name = 'id'): number | null {
  return toPositiveId(request.getParam(name))
}
