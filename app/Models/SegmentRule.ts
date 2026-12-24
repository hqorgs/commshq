import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

export default defineModel({
  name: 'SegmentRule', table: 'segment_rules', belongsTo: ['Team', 'Segment'],
  indexes: [{ name: 'segment_rules_segment_position_index', columns: ['segment_id', 'position'] }],
  traits: { useUuid: true, useTimestamps: true, useApi: { prefix: 'v1', uri: 'segment-rules', routes: ['index', 'show'], middleware: ['auth', 'team'] } },
  attributes: {
    field: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => 'added' },
    operator: { required: true, fillable: true, validation: { rule: schema.enum(['equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'before', 'after', 'exists', 'not_exists', 'in']) }, factory: () => 'less_than' },
    value: { required: false, fillable: true, validation: { rule: schema.json() }, factory: () => JSON.stringify(30) },
    position: { required: true, fillable: true, default: 0, validation: { rule: schema.number().min(0) }, factory: () => 0 },
  },
} as const)
