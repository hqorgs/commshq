import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'IdempotencyRecord',
  table: 'idempotency_records',
  belongsTo: ['Team'],
  indexes: [
    { name: 'idempotency_records_team_scope_key_unique', columns: ['team_id', 'scope', 'idem_key'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    scope: { required: true, fillable: false, validation: { rule: schema.string().max(80) }, factory: () => 'cluster_send' },
    idemKey: { required: true, fillable: false, validation: { rule: schema.string().max(256) }, factory: faker => faker.string.uuid() },
    requestHash: { required: true, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => '' },
    state: { required: true, fillable: false, default: 'in_progress', validation: { rule: schema.enum(['in_progress', 'completed', 'outcome_unknown']) }, factory: () => 'in_progress' },
    responseStatus: { required: false, fillable: false, validation: { rule: schema.number() }, factory: () => null },
    responseJson: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    expiresAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date(Date.now() + 86_400_000).toISOString() },
  },
} as const)
