import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'BulkSendItem',
  table: 'bulk_send_items',
  belongsTo: ['Team', 'BulkSend'],
  indexes: [
    { name: 'bulk_send_items_bulk_status_idx', columns: ['bulk_send_id', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    recipient: { required: true, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => 'ada@example.com' },
    recipientName: { required: false, fillable: false, validation: { rule: schema.string().max(160) }, factory: () => null },
    messageId: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: faker => `${faker.string.uuid()}@commshq.org` },
    variables: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    headers: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    uniqueArgs: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    status: { required: true, fillable: false, default: 'queued', validation: { rule: schema.enum(['queued', 'released', 'failed']) }, factory: () => 'queued' },
    failureReason: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
  },
} as const)
