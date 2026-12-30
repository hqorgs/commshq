import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'InboundAttachment',
  table: 'inbound_attachments',
  belongsTo: ['Team', 'InboundMessage'],
  indexes: [
    { name: 'inbound_attachments_msg_pos_unique', columns: ['inbound_message_id', 'position'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    position: { required: true, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => 1 },
    filename: { required: true, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => 'file.txt' },
    contentType: { required: true, fillable: false, validation: { rule: schema.string().max(160) }, factory: () => 'text/plain' },
    bytesize: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    contentId: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
    disposition: { required: true, fillable: false, default: 'attachment', validation: { rule: schema.enum(['inline', 'attachment']) }, factory: () => 'attachment' },
    contentBase64: { type: 'text', required: false, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: () => null },
  },
} as const)
