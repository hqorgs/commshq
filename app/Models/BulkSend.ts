import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'BulkSend',
  table: 'bulk_sends',
  belongsTo: ['Team', 'SendingCluster', 'Tenant'],
  indexes: [
    { name: 'bulk_sends_team_ref_idx', columns: ['team_id', 'reference'] },
    { name: 'bulk_sends_status_idx', columns: ['status', 'submitted_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    reference: { required: false, fillable: false, validation: { rule: schema.string().max(256) }, factory: () => null },
    status: { required: true, fillable: false, default: 'accepted', validation: { rule: schema.enum(['accepted', 'processing', 'completed']) }, factory: () => 'accepted' },
    fromAddress: { required: true, fillable: false, validation: { rule: schema.string().max(400) }, factory: () => 'hello@example.com' },
    totalMessages: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    releasedCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    failedCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    templatePayload: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    submittedAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    completedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    expiresAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date(Date.now() + 86_400_000).toISOString() },
    contentPurgedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
