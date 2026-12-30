import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'TeamNetworkPolicy',
  table: 'team_network_policies',
  belongsTo: ['Team'],
  indexes: [
    { name: 'team_network_policies_team_unique', columns: ['team_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    enabled: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    allowedCidrs: { required: true, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    allowedAsns: { required: true, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
  },
} as const)
