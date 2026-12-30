import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'MessageEvent',
  table: 'message_events',
  belongsTo: ['Team', 'SendingCluster', 'Tenant', 'SenderDomain'],
  indexes: [
    { name: 'message_events_team_occurred_idx', columns: ['team_id', 'occurred_at'] },
    { name: 'message_events_team_recipient_idx', columns: ['team_id', 'recipient', 'occurred_at'] },
    { name: 'message_events_cluster_occurred_idx', columns: ['sending_cluster_id', 'occurred_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    eventType: { required: true, fillable: false, validation: { rule: schema.enum(['processed', 'delivered', 'deferred', 'bounce', 'dropped', 'spamreport', 'unsubscribe', 'open', 'click']) }, factory: () => 'delivered' },
    recipient: { required: true, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => 'ada@example.com' },
    sender: { required: false, fillable: false, validation: { rule: schema.string().max(320) }, factory: () => 'hello@example.com' },
    subject: { required: false, fillable: false, validation: { rule: schema.string().max(998) }, factory: () => null },
    messageId: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
    mxProvider: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => 'other' },
    sendingIp: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => null },
    bounceClassification: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => null },
    bounceType: { required: false, fillable: false, validation: { rule: schema.enum(['bounce', 'blocked']) }, factory: () => null },
    bounceReason: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    smtpCode: { required: false, fillable: false, validation: { rule: schema.string().max(16) }, factory: () => null },
    enhancedCode: { required: false, fillable: false, validation: { rule: schema.string().max(16) }, factory: () => null },
    attempt: { required: true, fillable: false, default: 1, validation: { rule: schema.number().min(1) }, factory: () => 1 },
    explanation: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    nextStep: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    drainStatus: { required: false, fillable: false, validation: { rule: schema.string().max(32) }, factory: () => null },
    attribution: { required: false, fillable: false, validation: { rule: schema.enum(['verified', 'inferred']) }, factory: () => null },
    uniqueArgs: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    payload: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    occurredAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
