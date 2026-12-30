import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'DmarcReport',
  table: 'dmarc_reports',
  belongsTo: ['Team', 'SenderDomain'],
  indexes: [
    { name: 'dmarc_reports_domain_report_unique', columns: ['sender_domain_id', 'org_name', 'report_id'], unique: true },
  ],
  traits: { useUuid: true, useTimestamps: true },
  attributes: {
    orgName: { required: true, fillable: false, validation: { rule: schema.string().max(160) }, factory: () => 'google.com' },
    reportId: { required: true, fillable: false, validation: { rule: schema.string().max(160) }, factory: faker => faker.string.uuid() },
    dateBegin: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    dateEnd: { required: true, fillable: false, validation: { rule: schema.timestamp() }, factory: () => new Date().toISOString() },
    totalCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    passDkimCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    passSpfCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    alignedCount: { required: true, fillable: false, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
    records: { required: true, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
  },
} as const)
