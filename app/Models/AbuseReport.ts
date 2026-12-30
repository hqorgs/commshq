import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'AbuseReport',
  table: 'abuse_reports',
  belongsTo: ['Team', 'SenderDomain'],
  indexes: [
    { name: 'abuse_reports_status_created_idx', columns: ['status', 'created_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    reporterEmail: { required: true, fillable: true, validation: { rule: schema.string().email().max(254) }, factory: () => 'reporter@example.com' },
    fromAddress: { required: false, fillable: true, validation: { rule: schema.string().max(254) }, factory: () => null },
    messageId: { required: false, fillable: true, validation: { rule: schema.string().max(255) }, factory: () => null },
    description: { type: 'text', required: true, fillable: true, validation: { rule: schema.string() }, factory: () => 'Unsolicited email' },
    originalHeaders: { type: 'text', required: false, fillable: true, validation: { rule: schema.string() }, factory: () => null },
    status: { required: true, fillable: false, default: 'open', validation: { rule: schema.enum(['open', 'reviewing', 'actioned', 'dismissed']) }, factory: () => 'open' },
  },
} as const)
