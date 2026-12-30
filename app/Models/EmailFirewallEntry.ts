import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'EmailFirewallEntry',
  table: 'email_firewall_entries',
  belongsTo: ['Team'],
  indexes: [
    { name: 'email_firewall_entries_team_list_val_unique', columns: ['team_id', 'list', 'value'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    list: { required: true, fillable: true, validation: { rule: schema.enum(['allow', 'deny']) }, factory: () => 'deny' },
    value: { required: true, fillable: true, validation: { rule: schema.string().max(255) }, factory: () => 'mailinator.com' },
  },
} as const)
