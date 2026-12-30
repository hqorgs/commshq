import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'OutboundMessage',
  table: 'outbound_messages',
  belongsTo: ['Team', 'SendingCluster', 'Tenant'],
  indexes: [
    { name: 'outbound_messages_team_created_idx', columns: ['team_id', 'created_at'] },
    { name: 'outbound_messages_expires_idx', columns: ['expires_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    messageId: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: faker => `<${faker.string.uuid()}@commshq.org>` },
    fromAddress: { required: true, fillable: false, validation: { rule: schema.string().max(400) }, factory: () => 'hello@example.com' },
    toAddresses: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    ccAddresses: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    bccAddresses: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    subject: { required: true, fillable: false, validation: { rule: schema.string().max(998) }, factory: () => 'Hello' },
    source: { required: true, fillable: false, default: 'api', validation: { rule: schema.enum(['api', 'bulk', 'dashboard', 'campaign', 'automation']) }, factory: () => 'api' },
    sandbox: { required: true, fillable: false, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    bytesize: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    textBody: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    htmlBody: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    rawEml: { type: 'text', required: false, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: () => null },
    attachmentsMeta: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    retentionDays: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    expiresAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
