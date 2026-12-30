import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'SendingIp',
  table: 'sending_ips',
  belongsTo: ['Team'],
  indexes: [
    { name: 'sending_ips_address_unique', columns: ['address'], unique: true },
    { name: 'sending_ips_kind_class_status_idx', columns: ['kind', 'classification', 'status'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    address: { required: true, fillable: false, validation: { rule: schema.string().max(64) }, factory: () => '203.0.113.10' },
    kind: { required: true, fillable: false, default: 'shared', validation: { rule: schema.enum(['shared', 'dedicated']) }, factory: () => 'shared' },
    classification: { required: true, fillable: false, default: 'transactional', validation: { rule: schema.enum(['transactional', 'bulk']) }, factory: () => 'transactional' },
    region: { required: true, fillable: false, default: 'us', validation: { rule: schema.enum(['us', 'eu']) }, factory: () => 'us' },
    provider: { required: true, fillable: false, default: 'manual', validation: { rule: schema.enum(['aws', 'hetzner', 'vultr', 'manual']) }, factory: () => 'manual' },
    status: { required: true, fillable: false, default: 'available', validation: { rule: schema.enum(['available', 'reserved', 'warming', 'active', 'cooling_down', 'quarantined']) }, factory: () => 'available' },
    warmupMode: { required: true, fillable: false, default: 'standard', validation: { rule: schema.enum(['standard', 'slow', 'fast', 'manual']) }, factory: () => 'standard' },
    warmupStartedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    warmupEndsAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    warmupDailyCap: { required: false, fillable: false, validation: { rule: schema.number().min(0) }, factory: () => null },
    warmupHold: { required: false, fillable: false, validation: { rule: schema.string().max(255) }, factory: () => null },
    egressDownSince: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    salePriceCents: { required: false, fillable: false, validation: { rule: schema.number().min(0) }, factory: () => null },
    salePriceUntil: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    feedbackLoops: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
  },
} as const)
