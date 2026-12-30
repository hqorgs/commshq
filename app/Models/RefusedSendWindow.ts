import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'RefusedSendWindow',
  table: 'refused_send_windows',
  belongsTo: ['Team', 'SendingCluster'],
  indexes: [
    { name: 'refused_send_windows_cluster_user_reason_idx', columns: ['sending_cluster_id', 'smtp_username', 'reason'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    smtpUsername: { required: true, fillable: false, validation: { rule: schema.string().max(80) }, factory: () => 'smtp_default' },
    reason: { required: true, fillable: false, validation: { rule: schema.string().max(120) }, factory: () => 'throttled' },
    count: { required: true, fillable: false, default: 1, validation: { rule: schema.number().min(1) }, factory: () => 1 },
    firstAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    lastAt: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
  },
} as const)
