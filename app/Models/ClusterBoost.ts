import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'ClusterBoost',
  table: 'cluster_boosts',
  belongsTo: ['Team', 'SendingCluster'],
  indexes: [
    { name: 'cluster_boosts_cluster_status_index', columns: ['sending_cluster_id', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    targetPlan: { required: true, fillable: false, validation: { rule: schema.string().max(40) }, factory: () => 'small' },
    emailsPerHour: { required: true, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => 15000 },
    emailsPerDay: { required: true, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => 90000 },
    priceCents: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 1500 },
    status: { required: true, fillable: false, default: 'active', validation: { rule: schema.enum(['scheduled', 'active', 'completed', 'cancelled']) }, factory: () => 'active' },
    source: { required: true, fillable: false, default: 'manual', validation: { rule: schema.enum(['manual', 'auto']) }, factory: () => 'manual' },
    startsAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    endsAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date(Date.now() + 86_400_000).toISOString() },
  },
} as const)
