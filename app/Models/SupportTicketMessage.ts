import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'SupportTicketMessage',
  table: 'support_ticket_messages',
  belongsTo: ['Team', 'SupportTicket'],
  indexes: [
    { name: 'support_ticket_messages_ticket_idx', columns: ['support_ticket_id', 'created_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    senderRole: { required: true, fillable: false, default: 'customer', validation: { rule: schema.enum(['customer', 'support']) }, factory: () => 'customer' },
    body: { type: 'text', required: true, fillable: true, validation: { rule: schema.string() }, factory: () => 'Need assistance' },
  },
} as const)
