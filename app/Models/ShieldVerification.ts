import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'ShieldVerification',
  table: 'shield_verifications',
  belongsTo: ['Team', 'ShieldSite'],
  indexes: [
    { name: 'shield_verifications_jti_unique', columns: ['token_jti'], unique: true },
    { name: 'shield_verifications_site_created_idx', columns: ['shield_site_id', 'created_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    tokenJti: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => null },
    passed: { required: true, fillable: false, default: false, validation: { rule: schema.boolean() }, factory: () => true },
    verdict: { required: true, fillable: false, default: 'pass', validation: { rule: schema.string().max(40) }, factory: () => 'pass' },
    reasons: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    hostname: { required: false, fillable: false, validation: { rule: schema.string().max(253) }, factory: () => null },
    email: { required: false, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => null },
    redeemedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
