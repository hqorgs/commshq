import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'Tenant',
  table: 'tenants',
  belongsTo: ['Team'],
  indexes: [
    { name: 'tenants_team_slug_unique', columns: ['team_id', 'slug'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => 'Default' },
    slug: { required: true, fillable: true, validation: { rule: schema.string().max(80) }, factory: () => 'default' },
    isDefault: { required: true, fillable: false, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    suppressHardBounces: { required: true, fillable: true, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    suspendedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    suspendedReason: { required: false, fillable: false, validation: { rule: schema.string().max(500) }, factory: () => null },
    operatorHeld: { required: true, fillable: false, default: false, validation: { rule: schema.boolean() }, factory: () => false },
  },
} as const)
