import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'PlannedSend',
  table: 'planned_sends',
  belongsTo: ['Team', 'SendingCluster'],
  indexes: [
    { name: 'planned_sends_team_status_index', columns: ['team_id', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(160) }, factory: () => 'Product launch' },
    volumePerHour: { required: true, fillable: true, validation: { rule: schema.number().min(1) }, factory: () => 10000 },
    scheduledFor: { required: true, fillable: true, validation: { rule: schema.timestamp() }, factory: () => new Date(Date.now() + 86_400_000).toISOString() },
    status: { required: true, fillable: false, default: 'open', validation: { rule: schema.enum(['open', 'completed', 'cancelled']) }, factory: () => 'open' },
    assessment: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
  },
} as const)
