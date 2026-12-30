import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'EmailFirewallConfig',
  table: 'email_firewall_configs',
  belongsTo: ['Team'],
  indexes: [
    { name: 'email_firewall_configs_team_unique', columns: ['team_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    enabledChecks: { required: true, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify(['temp_providers']) },
  },
} as const)
