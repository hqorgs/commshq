import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'MessageTemplateVersion',
  table: 'message_template_versions',
  belongsTo: ['Team', 'MessageTemplate'],
  indexes: [
    { name: 'message_template_versions_tpl_rev_unique', columns: ['message_template_id', 'revision'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    revision: { required: true, fillable: false, validation: { rule: schema.number().min(1) }, factory: () => 1 },
    engine: { required: true, fillable: false, default: 'liquid', validation: { rule: schema.enum(['blocks', 'liquid', 'stx']) }, factory: () => 'liquid' },
    subject: { required: false, fillable: false, validation: { rule: schema.string().max(998) }, factory: () => 'Hello' },
    htmlBody: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => '' },
    plainText: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => '' },
    globalCss: { type: 'text', required: false, fillable: false, validation: { rule: schema.string() }, factory: () => '' },
    defaultFrom: { required: false, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => null },
    defaultReplyTo: { required: false, fillable: false, validation: { rule: schema.string().max(254) }, factory: () => null },
    publishedAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
