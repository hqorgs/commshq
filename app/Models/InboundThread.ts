import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'InboundThread',
  table: 'inbound_threads',
  belongsTo: ['Team', 'Inbox'],
  indexes: [
    { name: 'inbound_threads_inbox_key_unique', columns: ['inbox_id', 'thread_key'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    threadKey: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: faker => faker.string.uuid() },
    subject: { required: true, fillable: false, validation: { rule: schema.string().max(998) }, factory: () => 'Conversation' },
    participants: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    messageCount: { required: true, fillable: false, default: 1, validation: { rule: schema.number().min(0) }, factory: () => 1 },
    lastMessageAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
