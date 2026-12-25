import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'
import { clientAddress, response } from '@stacksjs/router'
import AiGeneration from '../../../Models/AiGeneration'
import AuditEvent from '../../../Models/AuditEvent'
import { canGenerateAi } from '../../../Support/aiGenerationPolicy'
import { activeTeam } from '../../../Support/activeTeam'
import { checkInput } from '../../../Support/actionInput'

export default new Action({
  name: 'Decide AI Draft',
  description: 'Records an explicit human approval or rejection for a Bedrock-assisted draft',
  method: 'POST',

  async handle(request: RequestInstance) {
    const membership = await activeTeam(request)
    const teamId = membership?.teamId ?? null
    const user = await request.user()
    if (!teamId || !user) return response.json({ error: 'Active team required' }, 403)
    if (!canGenerateAi(membership?.role)) return response.json({ error: 'AI review is not open to viewers' }, 403)

    const path = await checkInput<{ id: number }>({ id: request.getParam('id') }, { id: { validator: 'PositiveId', message: 'AI generation id must be a positive integer' } })
    if (!path.ok) return response.json({ error: path.message }, 422)
    const id = path.value.id
    const decision = String(request.get('decision') || '').toLowerCase() as 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(decision)) return response.json({ error: 'Decision must be approved or rejected' }, 422)

    const generation = await AiGeneration.where('id', id).where('team_id', teamId).first()
    if (!generation) return response.json({ error: 'AI generation not found' }, 404)
    if (generation.status !== 'draft') return response.json({ error: `AI generation is already ${generation.status}` }, 409)

    const decidedAt = new Date().toISOString()
    await AiGeneration.forceUpdate(generation.id, {
      status: decision,
      approvedBy: decision === 'approved' ? Number(user.id) : null,
      approvedAt: decision === 'approved' ? decidedAt : null,
    })
    await AuditEvent.forceCreate({
      team_id: teamId,
      user_id: Number(user.id),
      action: `ai_generation.${decision}`,
      subjectType: 'AiGeneration',
      subjectId: String(generation.id),
      metadata: JSON.stringify({ purpose: generation.purpose, model: generation.model }),
      ipAddress: clientAddress(request as unknown as Request) ?? undefined,
      occurredAt: decidedAt,
    })

    return response.json({ data: await AiGeneration.where('id', id).where('team_id', teamId).first() })
  },
})
