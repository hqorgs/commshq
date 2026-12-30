import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'ClusterSmtpCredential',
  table: 'cluster_smtp_credentials',
  belongsTo: ['Team', 'SendingCluster', 'Tenant'],
  indexes: [
    { name: 'cluster_smtp_credentials_username_unique', columns: ['username'], unique: true },
    { name: 'cluster_smtp_credentials_cluster_index', columns: ['sending_cluster_id', 'enabled'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    username: { required: true, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => 'smtp_test000000000001' },
    passwordHash: { type: 'text', required: true, fillable: false, guarded: true, hidden: true, validation: { rule: schema.string() }, factory: () => '' },
    allowAuthLogin: { required: true, fillable: true, default: false, validation: { rule: schema.boolean() }, factory: () => false },
    enabled: { required: true, fillable: false, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    lastUsedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
