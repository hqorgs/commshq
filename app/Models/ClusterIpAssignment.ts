import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'ClusterIpAssignment',
  table: 'cluster_ip_assignments',
  belongsTo: ['Team', 'SendingCluster', 'SendingIp'],
  indexes: [
    { name: 'cluster_ip_assignments_cluster_ip_unique', columns: ['sending_cluster_id', 'sending_ip_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    weight: { required: true, fillable: true, default: 100, validation: { rule: schema.number().min(1).max(100) }, factory: () => 100 },
  },
} as const)
