import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'SendingCluster',
  table: 'sending_clusters',
  belongsTo: ['Team'],
  indexes: [
    { name: 'sending_clusters_team_status_index', columns: ['team_id', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => 'Primary' },
    classification: { required: true, fillable: false, default: 'transactional', validation: { rule: schema.enum(['transactional', 'bulk']) }, factory: () => 'transactional' },
    region: { required: true, fillable: false, default: 'us', validation: { rule: schema.enum(['us', 'eu']) }, factory: () => 'us' },
    plan: { required: true, fillable: false, default: 'nano', validation: { rule: schema.enum(['nano', 'micro', 'small', 'medium', 'large', 'xl', 'burst', 'enterprise']) }, factory: () => 'nano' },
    size: { required: true, fillable: true, default: 'small', validation: { rule: schema.string().max(40) }, factory: () => 'small' },
    baseEmailsPerHour: { required: true, fillable: false, default: 100, validation: { rule: schema.number().min(0) }, factory: () => 100 },
    baseEmailsPerDay: { required: true, fillable: false, default: 600, validation: { rule: schema.number().min(0) }, factory: () => 600 },
    ipAssignment: { required: true, fillable: false, default: 'shared', validation: { rule: schema.enum(['shared', 'dedicated']) }, factory: () => 'shared' },
    desiredStatus: { required: true, fillable: false, default: 'active', validation: { rule: schema.enum(['active', 'suspended', 'deprovisioned']) }, factory: () => 'active' },
    status: { required: true, fillable: false, default: 'active', validation: { rule: schema.enum(['provisioning', 'active', 'suspended', 'deprovisioned']) }, factory: () => 'active' },
    warmupOverflow: { required: true, fillable: true, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    autoBoostSku: { required: false, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => null },
    autoBoostMonthlyLimit: { required: true, fillable: false, default: 3, validation: { rule: schema.number().min(0) }, factory: () => 3 },
    autoBoostUsedThisMonth: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    smtpEndpoint: { required: true, fillable: false, default: 'smtp.commshq.org:587', validation: { rule: schema.string().max(200) }, factory: () => 'smtp.commshq.org:587' },
    httpEndpoint: { required: true, fillable: false, default: 'inject.commshq.org:443', validation: { rule: schema.string().max(200) }, factory: () => 'inject.commshq.org:443' },
    sendingReady: { required: true, fillable: false, default: true, validation: { rule: schema.boolean() }, factory: () => true },
    suspendedReason: { required: false, fillable: false, validation: { rule: schema.string().max(500) }, factory: () => null },
  },
} as const)
