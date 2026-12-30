import { defineModel, teamMembershipOwnership } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

/**
 * The framework's team, plus what CommsHQ keeps about a workspace.
 *
 * `mailingAddress` is the postal address at the foot of its marketing email,
 * which the CAN-SPAM Act and Canada's CASL require. It is written only by
 * `UpdateWorkspaceSettingsAction`.
 */
export default defineModel({
  name: 'Team',
  table: 'teams',
  primaryKey: 'id',
  autoIncrement: true,

  // The owner column is the primary key: a caller may write the team they are
  // actually a member of, resolved by the same auth path every other
  // team-scoped model uses (stacksjs/stacks#2375).
  ownership: teamMembershipOwnership(),

  traits: {
    useUuid: true,
    useTimestamps: true,
    useSearch: {
      displayable: ['id', 'name', 'description', 'memberCount', 'createdAt'],
      searchable: ['name', 'description'],
      sortable: ['name', 'createdAt', 'updatedAt', 'memberCount'],
      filterable: ['status'],
    },

    useSeeder: {
      count: 5,
    },

    useApi: {
      // Read-only: membership scoping cannot tell a viewer from an owner, so
      // a generated update or destroy let any member rename or delete the team,
      // and a generated store made a team nobody owned.
      uri: 'teams',
      routes: ['index', 'show'],
      middleware: ['auth'],
    },
  },

  hasMany: ['TeamMember', 'TeamInvitation'],

  attributes: {
    name: {
      order: 1,
      fillable: true,
      validation: {
        rule: schema.string().required().min(2).max(100),
      },
      factory: faker => faker.company.name(),
    },

    description: {
      order: 2,
      fillable: true,
      validation: {
        rule: schema.string().max(500),
      },
      factory: faker => faker.company.catchPhrase(),
    },

    mailingAddress: {
      order: 6,
      fillable: false,
      validation: {
        rule: schema.string().max(300),
      },
    },

    memberCount: {
      order: 3,
      fillable: false,
      default: 0,
      validation: {
        rule: schema.number().min(0),
      },
    },

    status: {
      order: 4,
      fillable: true,
      validation: {
        rule: schema.string(),
      },
      factory: faker => faker.helpers.arrayElement(['active', 'inactive']),
    },

    kycStatus: {
      fillable: false,
      default: 'pending',
      validation: { rule: schema.enum(['pending', 'approved', 'suspended']) },
      factory: () => 'approved',
    },

    kycApprovedAt: {
      required: false,
      fillable: false,
      validation: { rule: schema.timestamp() },
    },

    suspendedAt: {
      required: false,
      fillable: false,
      validation: { rule: schema.timestamp() },
    },

    suspendedReason: {
      required: false,
      fillable: false,
      validation: { rule: schema.string().max(500) },
    },

    outboundRetentionDays: {
      required: true,
      fillable: false,
      default: 0,
      validation: { rule: schema.number().min(0).max(365) },
    },

    primaryDkimCrossSign: {
      required: true,
      fillable: false,
      default: true,
      validation: { rule: schema.boolean() },
    },

    hasPaymentMethod: {
      required: true,
      fillable: false,
      default: false,
      validation: { rule: schema.boolean() },
    },

    timeZone: {
      required: false,
      fillable: true,
      default: 'UTC',
      validation: { rule: schema.string().max(64) },
    },

    locale: {
      required: false,
      fillable: true,
      default: 'en',
      validation: { rule: schema.string().max(16) },
    },
  },

  dashboard: {
    // Operators manage teams here; the generated API, which a team's own
    // members call, is read-only (see useApi above).
    writes: ['store', 'update', 'destroy'],
    columns: ['name', 'memberCount', 'status', 'createdAt'],
    // The row of numbers above the list: teams, active ones, members.
    regions: { listTop: 'DataStatCards' },
    // A count of members is called what it counts.
    fields: {
      memberCount: { label: 'Members' },
      description: { input: 'longtext' },
    },
    highlight: true,
  },
} as const)
