import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'Inbox',
  table: 'inboxes',
  belongsTo: ['Team', 'Tenant', 'SenderDomain'],
  indexes: [
    { name: 'inboxes_address_idx', columns: ['address', 'disabled_at'] },
    { name: 'inboxes_team_idx', columns: ['team_id', 'disabled_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => 'agent' },
    localPart: { required: true, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => 'agent' },
    host: { required: true, fillable: false, validation: { rule: schema.string().max(253) }, factory: () => 'inbound.commshq.org' },
    address: { required: true, fillable: false, validation: { rule: schema.string().max(320) }, factory: () => 'agent@inbound.commshq.org' },
    mxStatus: { required: true, fillable: false, default: 'not_required', validation: { rule: schema.enum(['not_required', 'pending', 'verified', 'failed']) }, factory: () => 'not_required' },
    mxTarget: { required: false, fillable: false, validation: { rule: schema.string().max(253) }, factory: () => 'inbound.commshq.org' },
    webhookUrl: { required: false, fillable: true, validation: { rule: schema.string().max(2048) }, factory: () => null },
    webhookFormat: { required: true, fillable: true, default: 'json', validation: { rule: schema.enum(['json', 'sendgrid_parse']) }, factory: () => 'json' },
    webhookSecretSealed: { type: 'text', required: true, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: faker => faker.string.uuid() },
    forwardTo: { required: false, fillable: true, validation: { rule: schema.string().max(254) }, factory: () => null },
    spamPolicy: { required: true, fillable: true, default: 'deliver', validation: { rule: schema.enum(['deliver', 'hold_suspect']) }, factory: () => 'deliver' },
    retentionHours: { required: true, fillable: false, default: 168, validation: { rule: schema.number().min(1) }, factory: () => 168 },
    storedBytes: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    disabledAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
