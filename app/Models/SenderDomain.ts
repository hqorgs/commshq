import { defineModel } from '@stacksjs/orm'
import { schema } from '@stacksjs/validation'

/**
 * A domain a workspace sends email from.
 *
 * Anybody may say a domain is theirs, and only DNS shows that it is. So any
 * number of workspaces may have it waiting, and one may have it verified.
 * With one row per domain, whoever typed it first kept its owner out.
 *
 * No generated API: `Actions/Api/V1/Sending` has the routes, and no request
 * body can set `status` (app/Support/senderDomains.ts).
 */
export default defineModel({
  name: 'SenderDomain',
  table: 'sender_domains',
  belongsTo: ['Team'],
  traits: { useUuid: true, useTimestamps: true },
  indexes: [
    { name: 'sender_domains_team_domain_unique', columns: ['team_id', 'domain'], unique: true },
    { name: 'sender_domains_verified_unique', columns: ['domain'], unique: true, where: `status = 'verified'` },
  ],
  attributes: {
    domain: { required: true, fillable: true, validation: { rule: schema.string().max(253) }, factory: faker => faker.internet.domainName() },
    status: { required: true, fillable: false, default: 'pending', validation: { rule: schema.enum(['pending', 'verified', 'failed', 'disabled']) }, factory: () => 'pending' },
    selector: { required: true, fillable: false, default: 'mail', validation: { rule: schema.string().max(63) }, factory: () => 'mail' },
    dnsRecords: { required: false, fillable: false, validation: { rule: schema.json() }, factory: () => JSON.stringify([]) },
    verifiedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
    lastCheckedAt: { required: false, fillable: false, validation: { rule: schema.timestamp() }, factory: () => null },
  },
  dashboard: {
    columns: ['domain', 'status', 'team', 'verifiedAt', 'lastCheckedAt'],
  },
} as const)
