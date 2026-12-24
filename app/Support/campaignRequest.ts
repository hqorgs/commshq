import type { RequestInstance } from '@stacksjs/types'
import type { CampaignRecord } from './campaignDelivery'
import { response } from '@stacksjs/router'
import AuditEvent from '../Models/AuditEvent'
import { activeTeam } from './activeTeam'
import { findCampaign } from './campaignDelivery'
import { canEditWorkspace } from './workspaceSettings'

export interface CampaignCaller {
  teamId: number
  userId: number
  campaign: CampaignRecord
}

/**
 * The campaign a `/v1/campaigns/{id}/...` request acts on, or the response
 * that refuses it.
 *
 * Sending reaches everybody on a list and cannot be taken back, so it needs an
 * admin or owner, as turning an automation on does. Writing a draft does not.
 */
export async function campaignCaller(request: RequestInstance, doing: string): Promise<CampaignCaller | Response> {
  const membership = await activeTeam(request)
  const user = await request.user()
  if (!membership || !user)
    return response.json({ error: 'Active team required' }, 403) as unknown as Response
  if (!canEditWorkspace(membership.role))
    return response.json({ error: `${doing} requires an admin or owner role` }, 403) as unknown as Response
  const id = Number(request.getParam('id'))
  const campaign = Number.isSafeInteger(id) && id > 0 ? await findCampaign(membership.teamId, id) : null
  if (!campaign)
    return response.json({ error: 'Campaign not found' }, 404) as unknown as Response
  return { teamId: membership.teamId, userId: Number(user.id), campaign }
}

export async function auditCampaign(caller: CampaignCaller, action: string, metadata: Record<string, unknown> = {}): Promise<void> {
  await AuditEvent.forceCreate({
    team_id: caller.teamId,
    user_id: caller.userId,
    action,
    subjectType: 'Campaign',
    subjectId: String(caller.campaign.id),
    metadata: JSON.stringify(metadata),
    occurredAt: new Date().toISOString(),
  })
}
