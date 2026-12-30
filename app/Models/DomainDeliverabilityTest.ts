import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'DomainDeliverabilityTest',
  table: 'domain_deliverability_tests',
  belongsTo: ['Team', 'SenderDomain'],
  indexes: [
    { name: 'domain_deliverability_tests_domain_idx', columns: ['sender_domain_id', 'created_at'] },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    status: { required: true, fillable: false, default: 'pending', validation: { rule: schema.enum(['pending', 'ready', 'failed']) }, factory: () => 'ready' },
    score: { required: false, fillable: false, validation: { rule: schema.number().min(0).max(100) }, factory: () => 95 },
    grade: { required: false, fillable: false, validation: { rule: schema.string().max(4) }, factory: () => 'A+' },
    report: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify({}) },
    completedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
} as const)
