import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'
import { cycleName } from '../Support/seedNames'

/**
 * The five segments a new workspace starts with, one per seeded row.
 *
 * Walked by position rather than drawn: `segments_team_name_unique` spans
 * (team_id, name), and two segments called "Engaged readers" in one workspace
 * are a list nobody can tell apart. See `cycleName`.
 */
const SEGMENT_NAMES = ['Engaged readers', 'High intent shoppers', 'New this week', 'Needs a win-back', 'SMS opted in'] as const

let nameRow = 0

export default defineModel({
  name: 'Segment', table: 'segments', belongsTo: ['Team'], hasMany: ['SegmentRule'],
  indexes: [{ name: 'segments_team_name_unique', columns: ['team_id', 'name'], unique: true }],
  // Listed, made, changed and deleted together with its rules: routes/api.ts.
  traits: { useUuid: true, useTimestamps: true, useApi: { prefix: 'v1', uri: 'segments', routes: ['show'], middleware: ['auth', 'team'] }, useSeeder: { count: 5 } },
  attributes: {
    name: { required: true, fillable: true, validation: { rule: schema.string().max(120) }, factory: () => cycleName(SEGMENT_NAMES, nameRow++) },
    description: { required: false, fillable: true, validation: { rule: schema.string().max(500) }, factory: faker => faker.company.catchPhrase() },
    matchType: { required: true, fillable: true, default: 'all', validation: { rule: schema.enum(['all', 'any']) }, factory: () => 'all' },
  },
  dashboard: { highlight: true },
} as const)
