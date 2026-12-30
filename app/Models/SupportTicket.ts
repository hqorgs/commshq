import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'SupportTicket',
  table: 'support_tickets',
  belongsTo: ['Team'],
  indexes: [
    { name: 'support_tickets_team_status_idx', columns: ['team_id', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    createdByUserId: { required: false, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => null },
    subject: { required: true, fillable: true, validation: { rule: schema.string().max(80) }, factory: () => 'Delivery help' },
    category: { required: true, fillable: true, default: 'other', validation: { rule: schema.enum(['sending', 'domains', 'receiving', 'billing', 'account', 'other']) }, factory: () => 'sending' },
    status: { required: true, fillable: false, default: 'open', validation: { rule: schema.enum(['open', 'pending', 'resolved']) }, factory: () => 'open' },
    resolvedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
