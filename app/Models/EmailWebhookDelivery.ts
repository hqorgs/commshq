import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'EmailWebhookDelivery',
  table: 'email_webhook_deliveries',
  belongsTo: ['Team', 'WebhookEndpoint'],
  indexes: [
    { name: 'email_webhook_deliveries_status_retry_idx', columns: ['status', 'next_retry_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    eventIds: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    payload: { type: 'text', required: true, fillable: false, validation: { rule: schema.string() }, factory: () => '[]' },
    attempt: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    status: { required: true, fillable: false, default: 'pending', validation: { rule: schema.enum(['pending', 'delivered', 'retrying', 'dead']) }, factory: () => 'pending' },
    httpStatus: { required: false, fillable: false, validation: { rule: schema.number() }, factory: () => null },
    responseExcerpt: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => null },
    nextRetryAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    deliveredAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
