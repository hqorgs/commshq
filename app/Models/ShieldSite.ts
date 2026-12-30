import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'ShieldSite',
  table: 'shield_sites',
  belongsTo: ['Team'],
  indexes: [
    { name: 'shield_sites_public_key_unique', columns: ['public_key'], unique: true },
    { name: 'shield_sites_team_idx', columns: ['team_id'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => 'Signup' },
    publicKey: { required: true, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => 'cs_pk_test' },
    secretKeySealed: { type: 'text', required: true, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: () => '' },
    allowedHostnames: { required: true, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    blockHosting: { required: true, fillable: true, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    blockFreeEmail: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    widgetVariant: { required: true, fillable: true, default: 'default', validation: { rule: schema.enum(['default', 'orb']) }, factory: () => 'default' },
    requireLiveness: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    livenessOnSuspicion: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    residentialProxyCamera: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    allowPasskeyStepup: { required: true, fillable: true, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    allowlist: { required: true, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
  },
} as const)
