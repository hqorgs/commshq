import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'AccessLogEntry',
  table: 'access_log_entries',
  belongsTo: ['Team'],
  indexes: [
    { name: 'access_log_entries_team_occurred_idx', columns: ['team_id', 'occurred_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    actorUserId: { required: false, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => null },
    actorKeyId: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => null },
    channel: { required: true, fillable: false, default: 'api', validation: { rule: schema.enum(['dashboard', 'api', 'mcp']) }, factory: () => 'api' },
    action: { required: true, fillable: false, validation: { rule: schema.enum(['recipient_lookup', 'suppression_remove', 'suppression_bulk_remove', 'outbound_read']) }, factory: () => 'recipient_lookup' },
    target: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => 'user@example.com' },
    metadata: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    occurredAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
