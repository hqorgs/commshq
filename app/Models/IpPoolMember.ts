import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'IpPoolMember',
  table: 'ip_pool_members',
  belongsTo: ['Team', 'IpPool', 'SendingIp'],
  indexes: [
    { name: 'ip_pool_members_pool_ip_unique', columns: ['ip_pool_id', 'sending_ip_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    weight: { required: true, fillable: true, default: 100, validation: { rule: schema.number().min(1).max(100) }, factory: () => 100 },
  },
} as const)
