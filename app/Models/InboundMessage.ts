import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'InboundMessage',
  table: 'inbound_messages',
  belongsTo: ['Team', 'Inbox', 'InboundThread'],
  indexes: [
    { name: 'inbound_messages_inbox_received_idx', columns: ['inbox_id', 'received_at'] },
    { name: 'inbound_messages_inbox_spam_idx', columns: ['inbox_id', 'spam_status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    messageId: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
    inReplyTo: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
    threadKey: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => 'thread' },
    fromAddress: { required: true, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => 'sender@example.com' },
    fromName: { required: false, fillable: false, validation: { rule: schema.string().max(200) }, factory: () => null },
    toAddress: { required: true, fillable: false, validation: { rule: schema.string().max(320) }, factory: () => 'agent@inbound.commshq.org' },
    plusTag: { required: false, fillable: false, validation: { rule: schema.string().max(120) }, factory: () => null },
    subject: { required: true, fillable: false, validation: { rule: schema.string().max(998) }, factory: () => 'Hello' },
    textBody: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => '' },
    htmlBody: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => '' },
    headers: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    envelope: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    authentication: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    spamVerdict: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({ status: 'clean', why: null, score: 0, reasons: [] }) },
    spamStatus: { required: true, fillable: false, default: 'clean', validation: { rule: schema.enum(['clean', 'suspect', 'not_scanned']) }, factory: () => 'clean' },
    virusVerdict: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({ status: 'clean', why: null }) },
    rejectedAttachments: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    rawEml: { type: 'text', required: false, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: () => null },
    bytesize: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    drainStatus: { required: true, fillable: false, default: 'stored', validation: { rule: schema.enum(['pending', 'stored', 'retrying', 'delivered', 'dead', 'held']) }, factory: () => 'stored' },
    heldFor: { required: false, fillable: false, validation: { rule: schema.enum(['spam', 'loop']) }, factory: () => null },
    label: { required: false, fillable: true, validation: { rule: schema.enum(['spam', 'not_spam']) }, factory: () => null },
    receivedAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    expiresAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date(Date.now() + 7 * 86_400_000).toISOString() },
  },
} as const)
