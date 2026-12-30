import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'IpPool',
  table: 'ip_pools',
  belongsTo: ['Team'],
  indexes: [
    { name: 'ip_pools_team_name_unique', columns: ['team_id', 'name'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(63) }, factory: () => 'default_pool' },
    classification: { required: true, fillable: false, default: 'transactional', validation: { rule: schema.enum(['transactional', 'bulk']) }, factory: () => 'transactional' },
    warmupOverflow: { required: true, fillable: true, default: true, validation: { rule: schema.boolean() }, factory: () => true },
  },
} as const)
