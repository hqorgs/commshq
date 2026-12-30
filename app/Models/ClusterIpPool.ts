import { defineModel } from '@stacksjs/orm'

export default defineModel({
  name: 'ClusterIpPool',
  table: 'cluster_ip_pools',
  belongsTo: ['Team', 'SendingCluster', 'IpPool'],
  indexes: [
    { name: 'cluster_ip_pools_cluster_pool_unique', columns: ['sending_cluster_id', 'ip_pool_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {},
} as const)
