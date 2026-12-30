import { appOrigin } from '../Hq/service'
import { authenticateInfraRequest, type InfraKeyScope, type InfraPrincipal } from '../Infra/auth'
import {
  buyClusterBoost,
  cancelClusterBoost,
  cancelPlannedSend,
  createCluster,
  createPlannedSend,
  createScopedApiKey,
  createSmtpCredential,
  createTenant,
  deleteTenant,
  extendClusterBoost,
  getNetworkPolicy,
  listClusters,
  listPlannedSends,
  listScopedApiKeys,
  listTenants,
  resumeTenant,
  revokeScopedApiKey,
  setClusterLifecycle,
  showCluster,
  showTenant,
  suspendTenant,
  teamSendingStatus,
  toggleSmtpCredential,
  updateCluster,
  updateClusterAutoBoost,
  updateNetworkPolicy,
  updateTenant,
} from '../Infra/clusters'
import {
  createSendingDomain,
  getDkimSigningSetting,
  latestDeliverabilityTest,
  listDmarcReports,
  listSendingDomains,
  mutateSendingDomainState,
  refreshSendingDomainKeys,
  runDeliverabilityTest,
  showSendingDomain,
  updateDkimSigningSetting,
  updateSendingDomainDkim,
  verifySendingDomainInfra,
} from '../Infra/domains'
import {
  createInbox,
  deleteInbox,
  labelInboundMessage,
  listInboundMessages,
  listInboxes,
  listInboxThreads,
  replyToInboundMessage,
  showInboundMessage,
  showInbox,
  showInboxThread,
  updateInbox,
  verifyInboxMx,
} from '../Infra/inboxes'
import { runProviderMigration } from '../Infra/migrations'
import {
  acquireOrAssignIp,
  attachOrDetachIpPool,
  createIpPool,
  deleteIpPool,
  listIpPools,
  listNetworkIps,
  mutateIpPoolMember,
  releaseDedicatedIp,
  showIpPool,
  unassignIpFromCluster,
  updateIpPool,
  updateIpWarmup,
} from '../Infra/network'
import {
  createOutboundWebhook,
  createSupportTicket,
  deleteOutboundWebhook,
  getDeliveryAnalytics,
  listAccessLogs,
  listMessageEvents,
  listOutboundWebhooks,
  listSupportTickets,
  lookupRecipient,
  replayWebhookDelivery,
  replySupportTicket,
  sendTestWebhook,
  showMessageEvent,
  showOutboundWebhook,
  showSupportTicket,
  updateOutboundWebhook,
} from '../Infra/observability'
import { buildMcpServerCard, gradeEmailDomain, redactMcpSecrets } from '../Infra/primitives'
import {
  addFirewallEntry,
  addSuppression,
  bulkDeleteSuppressions,
  composeAndQueueEmail,
  createBulkSend,
  deleteFirewallEntry,
  deleteSuppression,
  getFirewall,
  getOutboundRetention,
  listBulkSends,
  listOutboundMessages,
  listSuppressions,
  showBulkSend,
  showOutboundMessage,
  updateFirewall,
  updateOutboundRetention,
} from '../Infra/sending'
import {
  createShieldSite,
  deleteShieldSite,
  listShieldSites,
  rotateShieldSecret,
  showShieldSite,
  updateShieldSite,
} from '../Infra/shield'
import {
  createTemplate,
  deleteTemplate,
  duplicateTemplate,
  listTemplates,
  previewTemplate,
  publishTemplate,
  showTemplate,
  updateTemplate,
} from '../Infra/templates'

/**
 * CommsHQ Streamable HTTP MCP Server (`/mcp`).
 * Implements JSON-RPC 2.0 MCP protocol (`2026-07-28`, `2025-11-25`, `2025-06-18`)
 * with 40+ scope-filtered tools, automatic secret redaction (with one-time
 * exception for `create_smtp_credential`), built-in Prompts, and Resources.
 */

interface McpToolDef {
  name: string
  description: string
  scopes: readonly InfraKeyScope[]
  allowSecretKeys?: readonly string[]
  inputSchema: Record<string, unknown>
  run: (principal: InfraPrincipal, args: Record<string, unknown>) => Promise<Response | unknown>
}

const ALL_SCOPES: readonly InfraKeyScope[] = ['send_only', 'read_only', 'support', 'full_access']
const READ_SCOPES: readonly InfraKeyScope[] = ['read_only', 'support', 'full_access']
const SUPPORT_SCOPES: readonly InfraKeyScope[] = ['support', 'full_access']
const SEND_SCOPES: readonly InfraKeyScope[] = ['send_only', 'full_access']
const ADMIN_SCOPES: readonly InfraKeyScope[] = ['full_access']

const MCP_TOOLS: readonly McpToolDef[] = [
  // Identity & Status
  {
    name: 'whoami',
    description: 'Inspect the authenticated API key scope, team ID, KYC status, and rate limits.',
    scopes: ALL_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: async principal => ({ team_id: principal.teamUuid, scope: principal.scope, is_admin: principal.isAdmin, kyc_status: principal.kycStatus, suspended: principal.teamSuspended, channel: principal.channel }),
  },
  {
    name: 'get_team_status',
    description: 'Get full team sending readiness, cluster capacity, domain verification counts, and KYC status.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: p => teamSendingStatus(p),
  },
  // Sending & Bulk
  {
    name: 'send_email',
    description: 'Send a transactional email (supports hosted template_id/alias, Liquid variables, sandbox mode, attachments, and idempotency_key).',
    scopes: SEND_SCOPES,
    inputSchema: {
      type: 'object',
      properties: {
        from: { type: 'string' },
        to: { oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }] },
        subject: { type: 'string' },
        html: { type: 'string' },
        text: { type: 'string' },
        template_id: { type: 'string' },
        variables: { type: 'object' },
        cluster_id: { type: 'string' },
        sandbox: { type: 'boolean' },
        idempotency_key: { type: 'string' },
      },
      required: ['to'],
    },
    run: (p, args) => composeAndQueueEmail(p, args, {
      clusterId: args.cluster_id ? String(args.cluster_id) : null,
      idempotencyKey: args.idempotency_key ? String(args.idempotency_key) : null,
      allowSandbox: true,
    }),
  },
  {
    name: 'create_bulk_send',
    description: 'Queue a bulk send (up to 10,000 recipients per request) paced by cluster capacity.',
    scopes: SEND_SCOPES,
    inputSchema: { type: 'object', properties: { from: { type: 'string' }, subject: { type: 'string' }, html: { type: 'string' }, text: { type: 'string' }, recipients: { type: 'array' }, reference: { type: 'string' }, cluster_id: { type: 'string' } }, required: ['recipients'] },
    run: (p, args) => createBulkSend(p, args, args.cluster_id ? String(args.cluster_id) : null),
  },
  {
    name: 'list_bulk_sends',
    description: 'List bulk sends and their delivery progress.',
    scopes: [...SEND_SCOPES, 'read_only'],
    inputSchema: { type: 'object', properties: { reference: { type: 'string' } } },
    run: (p, args) => listBulkSends(p, args.reference ? String(args.reference) : null),
  },
  {
    name: 'get_bulk_send',
    description: 'Inspect a single bulk send by ID.',
    scopes: [...SEND_SCOPES, 'read_only'],
    inputSchema: { type: 'object', properties: { bulk_send_id: { type: 'string' } }, required: ['bulk_send_id'] },
    run: (p, args) => showBulkSend(p, String(args.bulk_send_id)),
  },
  // Tenants & Clusters
  {
    name: 'list_tenants',
    description: 'List sending tenants for multi-brand or multi-customer isolation.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: p => listTenants(p),
  },
  {
    name: 'create_tenant',
    description: 'Create an isolated sending tenant.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { name: { type: 'string' }, slug: { type: 'string' } }, required: ['name'] },
    run: (p, args) => createTenant(p, args),
  },
  {
    name: 'manage_tenant',
    description: 'Show, update, suspend, resume, or delete/migrate a tenant.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['show', 'update', 'suspend', 'resume', 'delete'] }, tenant_id: { type: 'string' }, name: { type: 'string' }, destination_tenant_id: { type: 'string' } }, required: ['action', 'tenant_id'] },
    run: (p, args) => {
      const id = String(args.tenant_id)
      if (args.action === 'show') return showTenant(p, id)
      if (args.action === 'update') return updateTenant(p, id, args)
      if (args.action === 'suspend') return suspendTenant(p, id, args.reason ? String(args.reason) : undefined)
      if (args.action === 'resume') return resumeTenant(p, id)
      return deleteTenant(p, id, args.destination_tenant_id ? String(args.destination_tenant_id) : undefined)
    },
  },
  {
    name: 'list_clusters',
    description: 'List sending clusters, fixed-capacity rolling 30-day usage, and active boosts.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: p => listClusters(p),
  },
  {
    name: 'create_cluster',
    description: 'Provision a new fixed-capacity sending cluster (starter_100k, growth_250k, scale_1m, volume_5m, high_volume_10m).',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { name: { type: 'string' }, plan: { type: 'string' }, tenant_id: { type: 'string' } }, required: ['name'] },
    run: (p, args) => createCluster(p, args),
  },
  {
    name: 'manage_cluster',
    description: 'Show, update, suspend, resume, reactivate, or buy/extend/cancel a 24h capacity boost on a cluster.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['show', 'update', 'suspend', 'resume', 'reactivate', 'buy_boost', 'extend_boost', 'cancel_boost', 'auto_boost'] }, cluster_id: { type: 'string' }, sku: { type: 'string' }, plan: { type: 'string' }, enabled: { type: 'boolean' } }, required: ['action', 'cluster_id'] },
    run: (p, args) => {
      const id = String(args.cluster_id)
      switch (args.action) {
        case 'show': return showCluster(p, id)
        case 'update': return updateCluster(p, id, args)
        case 'suspend': return setClusterLifecycle(p, id, 'suspend')
        case 'resume': return setClusterLifecycle(p, id, 'resume')
        case 'reactivate': return setClusterLifecycle(p, id, 'reactivate')
        case 'buy_boost': return buyClusterBoost(p, id, args)
        case 'extend_boost': return extendClusterBoost(p, id)
        case 'cancel_boost': return cancelClusterBoost(p, id)
        default: return updateClusterAutoBoost(p, id, args)
      }
    },
  },
  {
    name: 'create_smtp_credential',
    description: 'Create an SMTP credential for a cluster. Returns the plaintext password once.',
    scopes: ADMIN_SCOPES,
    allowSecretKeys: ['password', 'smtp_password'],
    inputSchema: { type: 'object', properties: { cluster_id: { type: 'string' }, name: { type: 'string' } }, required: ['cluster_id'] },
    run: (p, args) => createSmtpCredential(p, String(args.cluster_id), args),
  },
  {
    name: 'toggle_smtp_credential',
    description: 'Enable or disable a cluster SMTP credential.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { cluster_id: { type: 'string' }, credential_id: { type: 'string' }, enabled: { type: 'boolean' } }, required: ['cluster_id', 'credential_id', 'enabled'] },
    run: (p, args) => toggleSmtpCredential(p, String(args.cluster_id), String(args.credential_id), Boolean(args.enabled)),
  },
  {
    name: 'plan_send',
    description: 'List, create, or cancel a planned send with capacity and warmup assessment.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'cancel'] }, planned_send_id: { type: 'string' }, cluster_id: { type: 'string' }, scheduled_for: { type: 'string' }, expected_volume: { type: 'number' } } },
    run: (p, args) => {
      if (args.action === 'create') return createPlannedSend(p, args)
      if (args.action === 'cancel' && args.planned_send_id) return cancelPlannedSend(p, String(args.planned_send_id))
      return listPlannedSends(p)
    },
  },
  // Domains & Deliverability Lab
  {
    name: 'list_sending_domains',
    description: 'List verified and pending sending domains with DKIM, SPF, DMARC, and return-path status.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: p => listSendingDomains(p),
  },
  {
    name: 'create_sending_domain',
    description: 'Register a sending domain (CNAME delegated or BYO RSA/Ed25519 PEM DKIM) and return DNS records.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { domain: { type: 'string' }, dkim_mode: { type: 'string', enum: ['cname', 'byo_pem'] }, selector: { type: 'string' }, private_key_pem: { type: 'string' }, algorithm: { type: 'string', enum: ['rsa', 'ed25519'] } }, required: ['domain'] },
    run: (p, args) => createSendingDomain(p, args),
  },
  {
    name: 'verify_sending_domain',
    description: 'Verify DNS records (DKIM, SPF, DMARC, Return-Path) for a sending domain or run Deliverability Lab.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { domain_id: { type: 'string' }, action: { type: 'string', enum: ['show', 'verify', 'refresh_keys', 'test', 'latest_test', 'dmarc_reports', 'suspend', 'resume', 'make_primary', 'flush_queue', 'update_dkim'] }, private_key_pem: { type: 'string' }, selector: { type: 'string' } }, required: ['domain_id'] },
    run: (p, args) => {
      const id = String(args.domain_id)
      switch (args.action) {
        case 'show': return showSendingDomain(p, id)
        case 'refresh_keys': return refreshSendingDomainKeys(p, id)
        case 'test': return runDeliverabilityTest(p, id)
        case 'latest_test': return latestDeliverabilityTest(p, id)
        case 'dmarc_reports': return listDmarcReports(p, id)
        case 'suspend': return mutateSendingDomainState(p, id, 'suspend')
        case 'resume': return mutateSendingDomainState(p, id, 'resume')
        case 'make_primary': return mutateSendingDomainState(p, id, 'make_primary')
        case 'flush_queue': return mutateSendingDomainState(p, id, 'flush_queue')
        case 'update_dkim': return updateSendingDomainDkim(p, id, args)
        default: return verifySendingDomainInfra(p, id)
      }
    },
  },
  {
    name: 'check_public_domain_health',
    description: 'Run the A+ to F email domain DNS health grader (SPF 10-lookup, DKIM, DMARC, MTA-STS, TLS-RPT, BIMI, Spamhaus DBL) on any domain.',
    scopes: ALL_SCOPES,
    inputSchema: { type: 'object', properties: { domain: { type: 'string' }, selector: { type: 'string' } }, required: ['domain'] },
    run: async (_p, args) => gradeEmailDomain(String(args.domain), { selector: args.selector ? String(args.selector) : undefined, checkDnsbl: true }),
  },
  {
    name: 'manage_dkim_signing',
    description: 'Get or update primary-domain DKIM cross-signing settings.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { enabled: { type: 'boolean' } } },
    run: (p, args) => args.enabled === undefined ? getDkimSigningSetting(p) : updateDkimSigningSetting(p, args),
  },
  // Network IPs & Named IP Pools
  {
    name: 'list_network_ips',
    description: 'List dedicated sending IPs, warmup status, DNSBL health, and cluster assignments.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { region: { type: 'string' }, status: { type: 'string' } } },
    run: (p, args) => {
      const qs = new URLSearchParams()
      if (args.region) qs.set('region', String(args.region))
      if (args.status) qs.set('status', String(args.status))
      return listNetworkIps(p, qs)
    },
  },
  {
    name: 'manage_network_ip',
    description: 'Acquire, assign, unassign, update warmup, or release a dedicated sending IP.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['acquire', 'unassign', 'warmup', 'release'] }, ip_id: { type: 'string' }, cluster_id: { type: 'string' }, region: { type: 'string' }, warmup_enabled: { type: 'boolean' } }, required: ['action'] },
    run: (p, args) => {
      if (args.action === 'unassign') return unassignIpFromCluster(p, args)
      if (args.action === 'warmup') return updateIpWarmup(p, args)
      if (args.action === 'release') return releaseDedicatedIp(p, args)
      return acquireOrAssignIp(p, args)
    },
  },
  {
    name: 'manage_ip_pools',
    description: 'List, create, show, update, delete, add/remove IPs, or attach/detach named IP pools (transactional or marketing).',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'show', 'update', 'delete', 'add_ip', 'remove_ip', 'attach', 'detach'] }, pool_id: { type: 'string' }, name: { type: 'string' }, classification: { type: 'string', enum: ['transactional', 'marketing'] }, ip_id: { type: 'string' }, cluster_id: { type: 'string' } } },
    run: (p, args) => {
      const id = String(args.pool_id ?? '')
      switch (args.action) {
        case 'create': return createIpPool(p, args)
        case 'show': return showIpPool(p, id)
        case 'update': return updateIpPool(p, id, args)
        case 'delete': return deleteIpPool(p, id)
        case 'add_ip': return mutateIpPoolMember(p, id, 'add', args)
        case 'remove_ip': return mutateIpPoolMember(p, id, 'remove', args)
        case 'attach': return attachOrDetachIpPool(p, id, 'attach', args)
        case 'detach': return attachOrDetachIpPool(p, id, 'detach', args)
        default: return listIpPools(p, args.classification ? String(args.classification) : null)
      }
    },
  },
  // Firewall, Suppressions, Outbound Retention
  {
    name: 'manage_firewall',
    description: 'Inspect or update the pre-send email firewall checks and allow/deny entries.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['get', 'update', 'add_entry', 'delete_entry'] }, enabled_checks: { type: 'array', items: { type: 'string' } }, list: { type: 'string', enum: ['allow', 'deny'] }, value: { type: 'string' }, entry_id: { type: 'string' } } },
    run: (p, args) => {
      if (args.action === 'update') return updateFirewall(p, args)
      if (args.action === 'add_entry') return addFirewallEntry(p, args)
      if (args.action === 'delete_entry' && args.entry_id) return deleteFirewallEntry(p, String(args.entry_id))
      return getFirewall(p)
    },
  },
  {
    name: 'list_suppressions',
    description: 'Search suppressed email addresses (plus-tag stripped).',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { email: { type: 'string' }, reason: { type: 'string' } } },
    run: (p, args) => {
      const qs = new URLSearchParams()
      if (args.email) qs.set('email', String(args.email))
      if (args.reason) qs.set('reason', String(args.reason))
      return listSuppressions(p, qs)
    },
  },
  {
    name: 'manage_suppression',
    description: 'Add, delete, or bulk-delete recipient suppressions (logged in access log).',
    scopes: SUPPORT_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['add', 'delete', 'bulk_delete'] }, email: { type: 'string' }, reason: { type: 'string' }, suppression_id: { type: 'string' }, emails: { type: 'array', items: { type: 'string' } } }, required: ['action'] },
    run: (p, args) => {
      if (args.action === 'add') return addSuppression(p, args)
      if (args.action === 'bulk_delete') return bulkDeleteSuppressions(p, args)
      return deleteSuppression(p, String(args.suppression_id ?? args.email ?? ''))
    },
  },
  {
    name: 'outbound_messages',
    description: 'Inspect or configure outbound message retention and read archived sent emails.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'show', 'get_retention', 'set_retention'] }, message_id: { type: 'string' }, recipient: { type: 'string' }, retention_days: { type: 'number' } } },
    run: (p, args) => {
      if (args.action === 'get_retention') return getOutboundRetention(p)
      if (args.action === 'set_retention') return updateOutboundRetention(p, args)
      if (args.action === 'show' && args.message_id) return showOutboundMessage(p, String(args.message_id))
      const qs = new URLSearchParams()
      if (args.recipient) qs.set('recipient', String(args.recipient))
      return listOutboundMessages(p, qs)
    },
  },
  // Agent Inboxes, Threads & Replies
  {
    name: 'list_inboxes',
    description: 'List hosted (inbound.commshq.org) and custom-domain receiving inboxes.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: {} },
    run: p => listInboxes(p),
  },
  {
    name: 'create_inbox',
    description: 'Provision an instant hosted inbox (name@inbound.commshq.org) or custom-domain catch-all inbox.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { name: { type: 'string' }, local_part: { type: 'string' }, domain_id: { type: 'string' }, webhook_url: { type: 'string' }, forward_to: { type: 'string' }, spam_policy: { type: 'string', enum: ['deliver', 'hold_suspect'] } }, required: ['name'] },
    run: (p, args) => createInbox(p, args),
  },
  {
    name: 'manage_inbox',
    description: 'Show, update, verify MX records, or delete an inbox.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['show', 'update', 'verify_mx', 'delete'] }, inbox_id: { type: 'string' }, webhook_url: { type: 'string' }, forward_to: { type: 'string' }, spam_policy: { type: 'string' } }, required: ['action', 'inbox_id'] },
    run: (p, args) => {
      const id = String(args.inbox_id)
      if (args.action === 'show') return showInbox(p, id)
      if (args.action === 'update') return updateInbox(p, id, args)
      if (args.action === 'verify_mx') return verifyInboxMx(p, id)
      return deleteInbox(p, id)
    },
  },
  {
    name: 'list_inbox_messages',
    description: 'List inbound messages or conversation threads in an inbox.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { inbox_id: { type: 'string' }, mode: { type: 'string', enum: ['messages', 'threads'] }, spam: { type: 'string', enum: ['exclude', 'include', 'only'] }, q: { type: 'string' } }, required: ['inbox_id'] },
    run: (p, args) => {
      const id = String(args.inbox_id)
      if (args.mode === 'threads') return listInboxThreads(p, id)
      const url = new URL('https://commshq.local/inbound')
      if (args.spam) url.searchParams.set('spam', String(args.spam))
      if (args.q) url.searchParams.set('q', String(args.q))
      return listInboundMessages(p, id, url)
    },
  },
  {
    name: 'read_inbox_message',
    description: 'Read a single inbound message or full conversation thread, or label a message spam/not_spam.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { inbox_id: { type: 'string' }, message_id: { type: 'string' }, thread_id: { type: 'string' }, label: { type: 'string', enum: ['spam', 'not_spam'] } }, required: ['inbox_id'] },
    run: (p, args) => {
      const id = String(args.inbox_id)
      if (args.thread_id) return showInboxThread(p, id, String(args.thread_id))
      if (args.label && args.message_id) return labelInboundMessage(p, id, String(args.message_id), { label: args.label })
      return showInboundMessage(p, id, String(args.message_id ?? ''))
    },
  },
  {
    name: 'reply_to_inbox_message',
    description: 'Send a threaded reply (sets In-Reply-To, References, and Re: subject automatically) to an inbound message.',
    scopes: SEND_SCOPES,
    inputSchema: { type: 'object', properties: { inbox_id: { type: 'string' }, message_id: { type: 'string' }, text: { type: 'string' }, html: { type: 'string' }, subject: { type: 'string' } }, required: ['inbox_id', 'message_id'] },
    run: (p, args) => replyToInboundMessage(p, String(args.inbox_id), String(args.message_id), args),
  },
  // Hosted Templates
  {
    name: 'manage_templates',
    description: 'List, create, show, update, publish, duplicate, preview, or delete hosted Liquid/STX/Blocks email templates.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'show', 'update', 'publish', 'duplicate', 'preview', 'delete'] }, template_id: { type: 'string' }, name: { type: 'string' }, alias: { type: 'string' }, subject: { type: 'string' }, html: { type: 'string' }, text: { type: 'string' }, global_css: { type: 'string' }, variables: { type: 'object' } } },
    run: (p, args) => {
      const ref = String(args.template_id ?? args.alias ?? '')
      switch (args.action) {
        case 'create': return createTemplate(p, args)
        case 'show': return showTemplate(p, ref)
        case 'update': return updateTemplate(p, ref, args)
        case 'publish': return publishTemplate(p, ref)
        case 'duplicate': return duplicateTemplate(p, ref, args)
        case 'preview': return previewTemplate(p, ref, args)
        case 'delete': return deleteTemplate(p, ref)
        default: return listTemplates(p)
      }
    },
  },
  // Observability, Recipient Lookup, Analytics, Webhooks, Support
  {
    name: 'lookup_recipient',
    description: 'Answer "Why did this customer not receive my email?" with suppression status, classified bounce explanation, and recent events.',
    scopes: SUPPORT_SCOPES,
    inputSchema: { type: 'object', properties: { email: { type: 'string' } }, required: ['email'] },
    run: (p, args) => lookupRecipient(p, String(args.email)),
  },
  {
    name: 'search_events',
    description: 'Search granular message delivery events with optional structured rule-group filtering.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { event_id: { type: 'string' }, event_type: { type: 'string' }, recipient: { type: 'string' }, mx_provider: { type: 'string' }, limit: { type: 'number' } } },
    run: (p, args) => {
      if (args.event_id) return showMessageEvent(p, String(args.event_id))
      const url = new URL('https://commshq.local/events')
      if (args.event_type) url.searchParams.set('event_type', String(args.event_type))
      if (args.recipient) url.searchParams.set('recipient', String(args.recipient))
      if (args.mx_provider) url.searchParams.set('mx_provider', String(args.mx_provider))
      if (args.limit) url.searchParams.set('limit', String(args.limit))
      return listMessageEvents(p, url)
    },
  },
  {
    name: 'get_delivery_analytics',
    description: 'Get 6-dimension delivery analytics (mx_provider, sending_ip, bounce_classification, cluster_id, tenant_id, sending_domain_id) with anomaly detection.',
    scopes: READ_SCOPES,
    inputSchema: { type: 'object', properties: { days: { type: 'number' }, group_by: { type: 'string' }, compare: { type: 'boolean' } } },
    run: (p, args) => {
      const url = new URL('https://commshq.local/analytics')
      if (args.days) url.searchParams.set('days', String(args.days))
      if (args.group_by) url.searchParams.set('group_by', String(args.group_by))
      if (args.compare) url.searchParams.set('compare', 'true')
      return getDeliveryAnalytics(p, url)
    },
  },
  {
    name: 'manage_webhooks',
    description: 'List, create, show, update, delete, send_test, or replay outbound delivery webhooks.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'show', 'update', 'delete', 'send_test', 'replay'] }, webhook_id: { type: 'string' }, name: { type: 'string' }, url: { type: 'string' }, events: { type: 'array', items: { type: 'string' } } } },
    run: (p, args) => {
      const id = String(args.webhook_id ?? '')
      switch (args.action) {
        case 'create': return createOutboundWebhook(p, args)
        case 'show': return showOutboundWebhook(p, id)
        case 'update': return updateOutboundWebhook(p, id, args)
        case 'delete': return deleteOutboundWebhook(p, id)
        case 'send_test': return sendTestWebhook(p, id)
        case 'replay': return replayWebhookDelivery(p, id, args)
        default: return listOutboundWebhooks(p)
      }
    },
  },
  {
    name: 'manage_shield_sites',
    description: 'List, create, show, update, rotate_secret, or delete CommsShield anti-bot signup protection sites.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'show', 'update', 'rotate_secret', 'delete'] }, site_id: { type: 'string' }, name: { type: 'string' }, allowed_hostnames: { type: 'array', items: { type: 'string' } } } },
    run: (p, args) => {
      const id = String(args.site_id ?? '')
      switch (args.action) {
        case 'create': return createShieldSite(p, args)
        case 'show': return showShieldSite(p, id)
        case 'update': return updateShieldSite(p, id, args)
        case 'rotate_secret': return rotateShieldSecret(p, id)
        case 'delete': return deleteShieldSite(p, id)
        default: return listShieldSites(p)
      }
    },
  },
  {
    name: 'manage_security',
    description: 'Manage scoped API keys, IP/ASN network allowlist, and inspect compliance access logs.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list_keys', 'create_key', 'revoke_key', 'get_network_policy', 'update_network_policy', 'list_access_logs'] }, key_id: { type: 'string' }, name: { type: 'string' }, scope: { type: 'string' }, enabled: { type: 'boolean' }, allowed_cidrs: { type: 'array', items: { type: 'string' } }, allowed_asns: { type: 'array', items: { type: 'string' } } } },
    run: (p, args) => {
      switch (args.action) {
        case 'create_key': return createScopedApiKey(p, args)
        case 'revoke_key': return revokeScopedApiKey(p, String(args.key_id ?? ''))
        case 'get_network_policy': return getNetworkPolicy(p)
        case 'update_network_policy': return updateNetworkPolicy(p, args)
        case 'list_access_logs': return listAccessLogs(p, new URL('https://commshq.local/logs'))
        default: return listScopedApiKeys(p)
      }
    },
  },
  {
    name: 'manage_support_tickets',
    description: 'List, open, read, or reply to CommsHQ support tickets.',
    scopes: SUPPORT_SCOPES,
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['list', 'create', 'show', 'reply'] }, ticket_id: { type: 'string' }, subject: { type: 'string' }, category: { type: 'string' }, body: { type: 'string' } } },
    run: (p, args) => {
      if (args.action === 'create') return createSupportTicket(p, args)
      if (args.action === 'show' && args.ticket_id) return showSupportTicket(p, String(args.ticket_id))
      if (args.action === 'reply' && args.ticket_id) return replySupportTicket(p, String(args.ticket_id), args)
      return listSupportTickets(p)
    },
  },
  {
    name: 'migrate_provider',
    description: 'Run a 1-click import of domains, templates, and suppressions from SendGrid, Postmark, Mailgun, Resend, or PostShiba.',
    scopes: ADMIN_SCOPES,
    inputSchema: { type: 'object', properties: { provider: { type: 'string', enum: ['sendgrid', 'postmark', 'mailgun', 'resend', 'postshiba'] }, domains: { type: 'array' }, templates: { type: 'array' }, suppressions: { type: 'array' }, dry_run: { type: 'boolean' } }, required: ['provider'] },
    run: (p, args) => runProviderMigration(p, args),
  },
]

const MCP_PROMPTS = [
  { name: 'first_send_setup', description: 'Step-by-step setup to verify a domain, provision a cluster, and send your first email.' },
  { name: 'troubleshoot_missing_email', description: 'Diagnose why a recipient did not receive an email using lookup_recipient and search_events.' },
  { name: 'migrate_from_sendgrid', description: 'Migrate SendGrid domains, templates, suppressions, and X-SMTPAPI headers to CommsHQ.' },
  { name: 'import_dkim_key', description: 'Bring your existing RSA or Ed25519 DKIM private key with zero DNS downtime.' },
  { name: 'setup_agent_inbox', description: 'Create an instant AI agent inbox on inbound.commshq.org and reply to incoming threads.' },
]

const MCP_RESOURCES = [
  { uri: 'commshq://bounce-explanations', name: 'Bounce Classifications Reference', mimeType: 'application/json' },
  { uri: 'commshq://team-status', name: 'Live Team Readiness & Capacity', mimeType: 'application/json' },
  { uri: 'commshq://dns-checklist', name: 'Deliverability DNS Checklist', mimeType: 'text/markdown' },
]

function jsonRpcResult(id: unknown, result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, result }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

function jsonRpcError(id: unknown, code: number, message: string): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export function commshqMcpServerCard(): Record<string, unknown> {
  const origin = appOrigin()
  return buildMcpServerCard({
    name: 'commshq',
    version: '1.0.0',
    title: 'CommsHQ Email Infrastructure & Deliverability MCP',
    description: 'Send transactional and bulk email, manage fixed-capacity clusters, dedicated IPs, agent inboxes, hosted templates, CommsShield anti-bot sites, and diagnose delivery issues.',
    websiteUrl: origin,
    endpointUrl: `${origin}/mcp`,
  })
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  if (request.method === 'GET') {
    return new Response(JSON.stringify(commshqMcpServerCard()), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  }
  catch {
    return jsonRpcError(null, -32700, 'Parse error: invalid JSON body')
  }

  const id = body.id ?? null
  const method = String(body.method ?? '')
  const params = (body.params && typeof body.params === 'object' ? body.params : {}) as Record<string, unknown>

  if (method === 'ping') return jsonRpcResult(id, {})

  if (method === 'initialize') {
    const reqVersion = String(params.protocolVersion ?? '2026-07-28')
    const supported = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
    return jsonRpcResult(id, {
      protocolVersion: supported.includes(reqVersion) ? reqVersion : '2026-07-28',
      capabilities: { tools: { listChanged: false }, prompts: { listChanged: false }, resources: { listChanged: false } },
      serverInfo: { name: 'commshq-mcp', version: '1.0.0' },
    })
  }

  const auth = await authenticateInfraRequest(request, { channel: 'mcp', allowSession: true })
  if (auth instanceof Response) {
    return new Response(await auth.text(), {
      status: auth.status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    })
  }
  const principal: InfraPrincipal = auth

  if (method === 'tools/list') {
    const allowedTools = MCP_TOOLS
      .filter(t => t.scopes.includes(principal.scope))
      .map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema }))
    return jsonRpcResult(id, { tools: allowedTools })
  }

  if (method === 'tools/call') {
    const name = String(params.name ?? '')
    const args = (params.arguments && typeof params.arguments === 'object' ? params.arguments : {}) as Record<string, unknown>
    const tool = MCP_TOOLS.find(t => t.name === name)
    if (!tool) return jsonRpcError(id, -32601, `Unknown tool: ${name}`)
    if (!tool.scopes.includes(principal.scope)) {
      return jsonRpcError(id, -32003, `Scope '${principal.scope}' cannot invoke tool '${name}'.`)
    }

    try {
      const rawResult = await tool.run(principal, args)
      let parsed: unknown = rawResult
      let isError = false
      if (rawResult instanceof Response) {
        isError = !rawResult.ok
        const text = await rawResult.text()
        try { parsed = JSON.parse(text) }
        catch { parsed = { text } }
      }
      const allowKeys = new Set(tool.allowSecretKeys ?? [])
      const sanitized = redactMcpSecrets(parsed, allowKeys)
      return jsonRpcResult(id, {
        isError,
        content: [{ type: 'text', text: JSON.stringify(sanitized, null, 2) }],
      })
    }
    catch (err) {
      return jsonRpcResult(id, {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify({ error: 'tool_error', message: (err as Error).message }) }],
      })
    }
  }

  if (method === 'prompts/list') {
    return jsonRpcResult(id, { prompts: MCP_PROMPTS })
  }

  if (method === 'prompts/get') {
    const name = String(params.name ?? '')
    const found = MCP_PROMPTS.find(p => p.name === name)
    if (!found) return jsonRpcError(id, -32602, `Unknown prompt: ${name}`)
    const guideMap: Record<string, string> = {
      first_send_setup: '1. Call get_team_status. 2. Call create_sending_domain for your domain and publish the returned DKIM, SPF, DMARC, and Return-Path records. 3. Call verify_sending_domain. 4. Call create_cluster if none is active. 5. Call send_email with sandbox=true first, then live.',
      troubleshoot_missing_email: '1. Call lookup_recipient with the customer email. 2. Check suppression status and classified bounce explanation. 3. Call search_events for deeper SMTP history. 4. Only remove suppressions with manage_suppression if the user confirms.',
      migrate_from_sendgrid: '1. Export domains, templates, and suppressions from SendGrid. 2. Call migrate_provider with provider="sendgrid" and dry_run=true first. 3. Re-run with dry_run=false. 4. Point your app at POST /api/v1/emails (X-SMTPAPI unique_args works automatically).',
      import_dkim_key: '1. Call create_sending_domain with dkim_mode="byo_pem", selector, and private_key_pem (RSA or Ed25519). 2. Call verify_sending_domain to confirm zero-downtime live signing.',
      setup_agent_inbox: '1. Call create_inbox with a local name to get name@inbound.commshq.org immediately. 2. Poll list_inbox_messages or connect to GET /api/v1/inboxes/{id}/stream (SSE). 3. Respond with reply_to_inbox_message.',
    }
    return jsonRpcResult(id, {
      description: found.description,
      messages: [{ role: 'user', content: { type: 'text', text: guideMap[name] ?? found.description } }],
    })
  }

  if (method === 'resources/list') {
    return jsonRpcResult(id, { resources: MCP_RESOURCES })
  }

  if (method === 'resources/read') {
    const uri = String(params.uri ?? '')
    if (uri === 'commshq://bounce-explanations') {
      return jsonRpcResult(id, {
        contents: [{
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            categories: ['invalid_address', 'mailbox_unavailable', 'content_policy', 'reputation', 'frequency_volume', 'connection_timeout', 'unclassified'],
            auto_suppress: ['invalid_address', 'spam_complaint'],
            forward_alias_rule: 'A 5.1.1 bounce arriving more than 3 days after a successful delivery is treated as a broken forwarding alias and not auto-suppressed.',
          }, null, 2),
        }],
      })
    }
    if (uri === 'commshq://team-status') {
      const res = await teamSendingStatus(principal)
      return jsonRpcResult(id, { contents: [{ uri, mimeType: 'application/json', text: await res.text() }] })
    }
    if (uri === 'commshq://dns-checklist') {
      return jsonRpcResult(id, {
        contents: [{
          uri,
          mimeType: 'text/markdown',
          text: '# CommsHQ Deliverability DNS Checklist\n- SPF: Keep total DNS lookups at or below 10.\n- DKIM: Publish dual RSA-2048 + Ed25519 keys or CNAME delegation.\n- DMARC: Publish `_dmarc.<domain>` with `p=quarantine` or `p=reject` and point `rua` to your CommsHQ inbox.\n- Return-Path: Publish `rp.<domain>` CNAME for aligned bounce handling.\n- MTA-STS + TLS-RPT: Enforce opportunistic/strict TLS in transit.',
        }],
      })
    }
    return jsonRpcError(id, -32602, `Unknown resource URI: ${uri}`)
  }

  return jsonRpcError(id, -32601, `Unsupported MCP method: ${method}`)
}
