import { route } from '@stacksjs/router'
import { appOrigin } from '../app/Hq/service'
import { authenticateInfraRequest, type InfraKeyScope, type InfraPrincipal } from '../app/Infra/auth'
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
} from '../app/Infra/clusters'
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
} from '../app/Infra/domains'
import { apiJson } from '../app/Infra/errors'
import {
  createInbox,
  deleteInbox,
  downloadInboundAttachment,
  labelInboundMessage,
  listInboundMessages,
  listInboxes,
  listInboxThreads,
  rawInboundMessage,
  receiveInboundEmail,
  replyToInboundMessage,
  showInboundMessage,
  showInbox,
  showInboxThread,
  streamInboxEvents,
  updateInbox,
  verifyInboxMx,
} from '../app/Infra/inboxes'
import { runProviderMigration } from '../app/Infra/migrations'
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
} from '../app/Infra/network'
import {
  createOutboundWebhook,
  createSupportTicket,
  deleteOutboundWebhook,
  getDeliveryAnalytics,
  listAccessLogs,
  listMessageEventMetadata,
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
} from '../app/Infra/observability'
import { gradeEmailDomain } from '../app/Infra/primitives'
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
  handleHttpInject,
  importSuppressions,
  listBulkSends,
  listOutboundMessages,
  listSuppressions,
  showBulkSend,
  showOutboundMessage,
  submitPublicAbuseReport,
  updateFirewall,
  updateOutboundRetention,
} from '../app/Infra/sending'
import {
  createShieldChallenge,
  createShieldSite,
  deleteShieldSite,
  listShieldSites,
  mintShieldToken,
  renderShieldWidgetScript,
  rotateShieldSecret,
  showShieldSite,
  updateShieldSite,
  verifyShieldServerToken,
} from '../app/Infra/shield'
import {
  createTemplate,
  deleteTemplate,
  duplicateTemplate,
  listTemplates,
  previewTemplate,
  publishTemplate,
  showTemplate,
  updateTemplate,
} from '../app/Infra/templates'
import { handleMcpRequest } from '../app/Mcp/server'

/**
 * CommsHQ Developer Email Infrastructure REST API (`/api/v1/*`),
 * HTTP SMTP Injection (`/api/inject/v1`), CommsShield (`/shield/v1/*`, `/shield.js`),
 * Streamable HTTP MCP (`/mcp`), and Public Domain Health / Abuse Reporting.
 */

type RouteReq = any

async function readJsonBody(request: RouteReq): Promise<Record<string, unknown>> {
  try {
    const data = await (request as Request).json()
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  }
  catch {
    return {}
  }
}

function requestUrl(request: RouteReq): URL {
  const raw = String(request?.url || 'https://commshq.local/')
  return new URL(raw.startsWith('http') ? raw : `https://commshq.local${raw.startsWith('/') ? '' : '/'}${raw}`)
}

function param(request: RouteReq, name: string): string {
  const val = typeof request?.getParam === 'function' ? request.getParam(name) : request?.params?.[name]
  return String(val ?? '')
}

function withInfra(
  opts: {
    scopes?: readonly InfraKeyScope[]
    requireAdmin?: boolean
    forbidWhenSuspended?: boolean
    checkTeamParam?: boolean
  },
  handler: (principal: InfraPrincipal, request: RouteReq) => Promise<Response>,
) {
  return async (request: RouteReq): Promise<Response> => {
    const auth = await authenticateInfraRequest(request, {
      requiredScopes: opts.scopes,
      requireAdmin: opts.requireAdmin,
      forbidWhenSuspended: opts.forbidWhenSuspended,
      teamParam: opts.checkTeamParam ? param(request, 'teamId') : undefined,
      allowSession: true,
    })
    if (auth instanceof Response) return auth
    const method = String((request as { method?: string })?.method ?? 'GET').toUpperCase()
    if (auth.channel === 'dashboard' && auth.scope === 'read_only' && method !== 'GET' && method !== 'HEAD') {
      return apiJson({ error: 'forbidden', message: 'Read-only workspace viewers cannot perform write operations.' }, 403)
    }
    return handler(auth, request)
  }
}

const READ: readonly InfraKeyScope[] = ['read_only', 'support', 'full_access']
const SEND: readonly InfraKeyScope[] = ['send_only', 'full_access']
const SUPPORT: readonly InfraKeyScope[] = ['support', 'full_access']
const FULL: readonly InfraKeyScope[] = ['full_access']

// ============================================================================
// 1. Identity & Team Status
// ============================================================================

route.get('/api/v1/whoami', withInfra({}, async p => apiJson({
  team_id: p.teamUuid,
  scope: p.scope,
  is_admin: p.isAdmin,
  kyc_status: p.kycStatus,
  suspended: p.teamSuspended,
  has_payment_method: p.hasPaymentMethod,
})))

route.get('/api/v1/teams/{teamId}/status', withInfra({ scopes: READ, checkTeamParam: true }, p => teamSendingStatus(p)))
route.get('/api/v1/status', withInfra({ scopes: READ }, p => teamSendingStatus(p)))

// ============================================================================
// 2. Multi-Path Sending, Bulk Sends & HTTP SMTP Inject
// ============================================================================

route.post('/api/v1/emails', withInfra({ scopes: SEND, forbidWhenSuspended: true }, async (p, req) => {
  const body = await readJsonBody(req)
  const headers = (req as unknown as Request).headers
  return composeAndQueueEmail(p, body, {
    clusterId: headers?.get('x-commshq-cluster-id') ?? headers?.get('x-capsule-cluster-id') ?? (body.cluster_id ? String(body.cluster_id) : null),
    idempotencyKey: headers?.get('idempotency-key') ?? headers?.get('x-idempotency-key') ?? (body.idempotency_key ? String(body.idempotency_key) : null),
    allowSandbox: true,
  })
})).skipCsrf()

route.post('/api/v1/teams/{teamId}/clusters/{clusterId}/sends', withInfra({ scopes: SEND, forbidWhenSuspended: true, checkTeamParam: true }, async (p, req) => {
  const body = await readJsonBody(req)
  const headers = (req as unknown as Request).headers
  return composeAndQueueEmail(p, body, {
    clusterId: param(req, 'clusterId'),
    idempotencyKey: headers?.get('idempotency-key') ?? headers?.get('x-idempotency-key'),
    allowSandbox: true,
  })
})).skipCsrf()

route.post('/api/v1/emails/bulk', withInfra({ scopes: SEND, forbidWhenSuspended: true }, async (p, req) => {
  const body = await readJsonBody(req)
  const headers = (req as unknown as Request).headers
  return createBulkSend(p, body, headers?.get('x-commshq-cluster-id') ?? headers?.get('x-capsule-cluster-id'))
})).skipCsrf()
route.get('/api/v1/emails/bulk', withInfra({ scopes: [...SEND, 'read_only'] }, (p, req) => listBulkSends(p, requestUrl(req).searchParams.get('reference'))))
route.get('/api/v1/emails/bulk/{id}', withInfra({ scopes: [...SEND, 'read_only'] }, (p, req) => showBulkSend(p, param(req, 'id'))))

async function handleInjectRoute(req: RouteReq): Promise<Response> {
  return handleHttpInject(req as unknown as Request, await readJsonBody(req))
}

async function handleShieldVerifyRoute(req: RouteReq): Promise<Response> {
  const body = await readJsonBody(req)
  const authHeader = (req as unknown as Request).headers?.get?.('authorization')
  return verifyShieldServerToken(body, authHeader)
}

async function handleDomainHealthRoute(req: RouteReq): Promise<Response> {
  const url = requestUrl(req)
  const domain = (url.searchParams.get('domain') || '').trim()
  const selector = (url.searchParams.get('selector') || 'commshq').trim()
  if (!domain) return apiJson({ error: 'invalid', message: 'domain query parameter is required.' }, 422)
  return apiJson(await gradeEmailDomain(domain, { selector, checkDnsbl: true }))
}

route.post('/api/inject/v1', req => handleInjectRoute(req)).skipCsrf()

// ============================================================================
// 3. Tenants, Sending Clusters, Boosts, SMTP Creds & Planned Sends
// ============================================================================

const mountTenantRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/tenants`, withInfra({ scopes: READ, checkTeamParam }, p => listTenants(p)))
  route.post(`${prefix}/tenants`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createTenant(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/tenants/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showTenant(p, param(req, 'id'))))
  route.patch(`${prefix}/tenants/{id}`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => updateTenant(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/tenants/{id}/suspend`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => {
    const body = await readJsonBody(req)
    return suspendTenant(p, param(req, 'id'), body.reason ? String(body.reason) : undefined)
  })).skipCsrf()
  route.post(`${prefix}/tenants/{id}/resume`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => resumeTenant(p, param(req, 'id')))).skipCsrf()
  route.delete(`${prefix}/tenants/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => {
    const body = await readJsonBody(req)
    const dest = body.destination_tenant_id ? String(body.destination_tenant_id) : (requestUrl(req).searchParams.get('destination_tenant_id') ?? undefined)
    return deleteTenant(p, param(req, 'id'), dest)
  })).skipCsrf()
}
mountTenantRoutes('/api/v1/teams/{teamId}', true)
mountTenantRoutes('/api/v1', false)

const mountClusterRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/clusters`, withInfra({ scopes: READ, checkTeamParam }, p => listClusters(p)))
  route.post(`${prefix}/clusters`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createCluster(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/clusters/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showCluster(p, param(req, 'id'))))
  route.patch(`${prefix}/clusters/{id}`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => updateCluster(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/suspend`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => setClusterLifecycle(p, param(req, 'id'), 'suspend'))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/resume`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => setClusterLifecycle(p, param(req, 'id'), 'resume'))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/reactivate`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => setClusterLifecycle(p, param(req, 'id'), 'reactivate'))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/boost`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => buyClusterBoost(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/boost/extend`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, (p, req) => extendClusterBoost(p, param(req, 'id')))).skipCsrf()
  route.delete(`${prefix}/clusters/{id}/boost`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => cancelClusterBoost(p, param(req, 'id')))).skipCsrf()
  route.patch(`${prefix}/clusters/{id}/auto_boost`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => updateClusterAutoBoost(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/smtp_credentials`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createSmtpCredential(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/smtp_credentials/{credId}/enable`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => toggleSmtpCredential(p, param(req, 'id'), param(req, 'credId'), true))).skipCsrf()
  route.post(`${prefix}/clusters/{id}/smtp_credentials/{credId}/disable`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => toggleSmtpCredential(p, param(req, 'id'), param(req, 'credId'), false))).skipCsrf()
}
mountClusterRoutes('/api/v1/teams/{teamId}', true)
mountClusterRoutes('/api/v1', false)

const mountPlannedRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/planned_sends`, withInfra({ scopes: READ, checkTeamParam }, p => listPlannedSends(p)))
  route.post(`${prefix}/planned_sends`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createPlannedSend(p, await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/planned_sends/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => cancelPlannedSend(p, param(req, 'id')))).skipCsrf()
}
mountPlannedRoutes('/api/v1/teams/{teamId}', true)
mountPlannedRoutes('/api/v1', false)

// ============================================================================
// 4. Sending Domains, BYO DKIM, Deliverability Lab & DMARC RUA
// ============================================================================

const mountDomainRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/sending_domains`, withInfra({ scopes: READ, checkTeamParam }, p => listSendingDomains(p)))
  route.post(`${prefix}/sending_domains`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createSendingDomain(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/sending_domains/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showSendingDomain(p, param(req, 'id'))))
  route.patch(`${prefix}/sending_domains/{id}/dkim`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => updateSendingDomainDkim(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/refresh_keys`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => refreshSendingDomainKeys(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/verify`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => verifySendingDomainInfra(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/suspend`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => mutateSendingDomainState(p, param(req, 'id'), 'suspend'))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/resume`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => mutateSendingDomainState(p, param(req, 'id'), 'resume'))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/flush_queue`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => mutateSendingDomainState(p, param(req, 'id'), 'flush_queue'))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/make_primary`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => mutateSendingDomainState(p, param(req, 'id'), 'make_primary'))).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/move`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => {
    const body = await readJsonBody(req)
    return mutateSendingDomainState(p, param(req, 'id'), 'move', body)
  })).skipCsrf()
  route.post(`${prefix}/sending_domains/{id}/deliverability_test`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => runDeliverabilityTest(p, param(req, 'id')))).skipCsrf()
  route.get(`${prefix}/sending_domains/{id}/deliverability_test`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => latestDeliverabilityTest(p, param(req, 'id'))))
  route.get(`${prefix}/sending_domains/{id}/dmarc_reports`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listDmarcReports(p, param(req, 'id'))))
  route.get(`${prefix}/dkim_signing`, withInfra({ scopes: READ, checkTeamParam }, p => getDkimSigningSetting(p)))
  route.patch(`${prefix}/dkim_signing`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateDkimSigningSetting(p, await readJsonBody(req)))).skipCsrf()
}
mountDomainRoutes('/api/v1/teams/{teamId}', true)
mountDomainRoutes('/api/v1', false)

// ============================================================================
// 5. Network Dedicated IPs & Named IP Pools
// ============================================================================

const mountNetworkRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/network/ips`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listNetworkIps(p, requestUrl(req).searchParams)))
  route.post(`${prefix}/network/ips`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => acquireOrAssignIp(p, await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/network/ips/unassign`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => unassignIpFromCluster(p, await readJsonBody(req)))).skipCsrf()
  route.patch(`${prefix}/network/ips/warmup`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateIpWarmup(p, await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/network/ips/release`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => releaseDedicatedIp(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/ip_pools`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listIpPools(p, requestUrl(req).searchParams.get('classification'))))
  route.post(`${prefix}/ip_pools`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createIpPool(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/ip_pools/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showIpPool(p, param(req, 'id'))))
  route.patch(`${prefix}/ip_pools/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateIpPool(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/ip_pools/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteIpPool(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/ip_pools/{id}/add_ip`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => mutateIpPoolMember(p, param(req, 'id'), 'add', await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/ip_pools/{id}/remove_ip`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => mutateIpPoolMember(p, param(req, 'id'), 'remove', await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/ip_pools/{id}/attach`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => attachOrDetachIpPool(p, param(req, 'id'), 'attach', await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/ip_pools/{id}/detach`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => attachOrDetachIpPool(p, param(req, 'id'), 'detach', await readJsonBody(req)))).skipCsrf()
}
mountNetworkRoutes('/api/v1/teams/{teamId}', true)
mountNetworkRoutes('/api/v1', false)

// ============================================================================
// 6. Pre-Send Firewall, Suppressions & Outbound Message Archive
// ============================================================================

const mountSafetyRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/email_firewall`, withInfra({ scopes: READ, checkTeamParam }, p => getFirewall(p)))
  route.patch(`${prefix}/email_firewall`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateFirewall(p, await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/email_firewall/entries`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => addFirewallEntry(p, await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/email_firewall/entries/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteFirewallEntry(p, param(req, 'id')))).skipCsrf()

  route.get(`${prefix}/suppressions`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listSuppressions(p, requestUrl(req).searchParams)))
  route.post(`${prefix}/suppressions`, withInfra({ scopes: SUPPORT, checkTeamParam }, async (p, req) => addSuppression(p, await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/suppressions/import`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => importSuppressions(p, await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/suppressions/bulk_delete`, withInfra({ scopes: SUPPORT, checkTeamParam }, async (p, req) => bulkDeleteSuppressions(p, await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/suppressions/{id}`, withInfra({ scopes: SUPPORT, checkTeamParam }, (p, req) => deleteSuppression(p, param(req, 'id')))).skipCsrf()

  route.get(`${prefix}/outbound_retention`, withInfra({ scopes: READ, checkTeamParam }, p => getOutboundRetention(p)))
  route.patch(`${prefix}/outbound_retention`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateOutboundRetention(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/outbound_messages`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listOutboundMessages(p, requestUrl(req).searchParams)))
  route.get(`${prefix}/outbound_messages/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showOutboundMessage(p, param(req, 'id'), false)))
  route.get(`${prefix}/outbound_messages/{id}/raw`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, (p, req) => showOutboundMessage(p, param(req, 'id'), true)))
}
mountSafetyRoutes('/api/v1/teams/{teamId}', true)
mountSafetyRoutes('/api/v1', false)

// ============================================================================
// 7. Inboxes, Inbound Messages, Threads, One-Call Reply & Live SSE
// ============================================================================

const mountInboxRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/inboxes`, withInfra({ scopes: READ, checkTeamParam }, p => listInboxes(p)))
  route.post(`${prefix}/inboxes`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createInbox(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/inboxes/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showInbox(p, param(req, 'id'))))
  route.patch(`${prefix}/inboxes/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateInbox(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/inboxes/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteInbox(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/inboxes/{id}/verify_mx`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => verifyInboxMx(p, param(req, 'id')))).skipCsrf()
  route.get(`${prefix}/inboxes/{id}/stream`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => streamInboxEvents(p, param(req, 'id'), (req as unknown as Request).signal)))
  route.get(`${prefix}/inboxes/{id}/threads`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listInboxThreads(p, param(req, 'id'))))
  route.get(`${prefix}/inboxes/{id}/threads/{threadId}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showInboxThread(p, param(req, 'id'), param(req, 'threadId'))))
  route.get(`${prefix}/inboxes/{id}/inbound_messages`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listInboundMessages(p, param(req, 'id'), requestUrl(req))))
  route.get(`${prefix}/inboxes/{id}/inbound_messages/{msgId}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showInboundMessage(p, param(req, 'id'), param(req, 'msgId'))))
  route.patch(`${prefix}/inboxes/{id}/inbound_messages/{msgId}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => labelInboundMessage(p, param(req, 'id'), param(req, 'msgId'), await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/inboxes/{id}/inbound_messages/{msgId}/raw`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, (p, req) => rawInboundMessage(p, param(req, 'id'), param(req, 'msgId'))))
  route.get(`${prefix}/inboxes/{id}/inbound_messages/{msgId}/attachments/{index}`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, (p, req) => downloadInboundAttachment(p, param(req, 'id'), param(req, 'msgId'), param(req, 'index'))))
  route.post(`${prefix}/inboxes/{id}/inbound_messages/{msgId}/reply`, withInfra({ scopes: SEND, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => replyToInboundMessage(p, param(req, 'id'), param(req, 'msgId'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/inboxes/{id}/simulate_receive`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => {
    const body = await readJsonBody(req)
    const res = await receiveInboundEmail({
      to: String(body.to ?? ''),
      from: String(body.from ?? 'sender@example.com'),
      fromName: body.from_name ? String(body.from_name) : null,
      subject: body.subject ? String(body.subject) : 'Test message',
      text: body.text ? String(body.text) : '',
      html: body.html ? String(body.html) : '',
      headers: (body.headers && typeof body.headers === 'object' ? body.headers : {}) as Record<string, string>,
      attachments: Array.isArray(body.attachments) ? body.attachments as Array<{ filename: string, contentType: string, contentBase64: string }> : undefined,
      spamScore: typeof body.spam_score === 'number' ? body.spam_score : undefined,
    }, { teamId: p.teamId, inboxId: param(req, 'id') })
    return apiJson(res, res.accepted ? 201 : 422)
  })).skipCsrf()
}
mountInboxRoutes('/api/v1/teams/{teamId}', true)
mountInboxRoutes('/api/v1', false)

// ============================================================================
// 8. Hosted Triple-Engine Templates
// ============================================================================

const mountTemplateRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/templates`, withInfra({ scopes: READ, checkTeamParam }, p => listTemplates(p)))
  route.post(`${prefix}/templates`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createTemplate(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/templates/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showTemplate(p, param(req, 'id'))))
  route.patch(`${prefix}/templates/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateTemplate(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/templates/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteTemplate(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/templates/{id}/publish`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => publishTemplate(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/templates/{id}/duplicate`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => duplicateTemplate(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/templates/{id}/preview`, withInfra({ scopes: READ, checkTeamParam }, async (p, req) => previewTemplate(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
}
mountTemplateRoutes('/api/v1/teams/{teamId}', true)
mountTemplateRoutes('/api/v1', false)

// ============================================================================
// 9. Observability: Webhooks, Events, Recipient Lookup, Analytics, Keys, Support
// ============================================================================

const mountObservabilityRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/webhooks`, withInfra({ scopes: READ, checkTeamParam }, p => listOutboundWebhooks(p)))
  route.post(`${prefix}/webhooks`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createOutboundWebhook(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/webhooks/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showOutboundWebhook(p, param(req, 'id'))))
  route.patch(`${prefix}/webhooks/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateOutboundWebhook(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/webhooks/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteOutboundWebhook(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/webhooks/{id}/send_test`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => sendTestWebhook(p, param(req, 'id')))).skipCsrf()
  route.post(`${prefix}/webhooks/{id}/replay`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => replayWebhookDelivery(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()

  route.get(`${prefix}/events`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => listMessageEvents(p, requestUrl(req))))
  route.get(`${prefix}/events/metadata`, withInfra({ scopes: READ, checkTeamParam }, () => listMessageEventMetadata()))
  route.get(`${prefix}/events/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showMessageEvent(p, param(req, 'id'))))

  route.get(`${prefix}/recipients`, withInfra({ scopes: SUPPORT, checkTeamParam }, (p, req) => lookupRecipient(p, requestUrl(req).searchParams.get('email') || '')))
  route.get(`${prefix}/analytics`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => getDeliveryAnalytics(p, requestUrl(req))))
  route.get(`${prefix}/access_logs`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, (p, req) => listAccessLogs(p, requestUrl(req))))

  route.get(`${prefix}/api_keys`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, p => listScopedApiKeys(p)))
  route.post(`${prefix}/api_keys`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, async (p, req) => createScopedApiKey(p, await readJsonBody(req)))).skipCsrf()
  route.delete(`${prefix}/api_keys/{id}`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, (p, req) => revokeScopedApiKey(p, param(req, 'id')))).skipCsrf()

  route.get(`${prefix}/network_policy`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, p => getNetworkPolicy(p)))
  route.patch(`${prefix}/network_policy`, withInfra({ scopes: FULL, requireAdmin: true, checkTeamParam }, async (p, req) => updateNetworkPolicy(p, await readJsonBody(req)))).skipCsrf()

  route.get(`${prefix}/support_tickets`, withInfra({ scopes: SUPPORT, checkTeamParam }, p => listSupportTickets(p)))
  route.post(`${prefix}/support_tickets`, withInfra({ scopes: SUPPORT, checkTeamParam }, async (p, req) => createSupportTicket(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/support_tickets/{id}`, withInfra({ scopes: SUPPORT, checkTeamParam }, (p, req) => showSupportTicket(p, param(req, 'id'))))
  route.post(`${prefix}/support_tickets/{id}/replies`, withInfra({ scopes: SUPPORT, checkTeamParam }, async (p, req) => replySupportTicket(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()

  route.post(`${prefix}/migrations`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => runProviderMigration(p, await readJsonBody(req)))).skipCsrf()
}
mountObservabilityRoutes('/api/v1/teams/{teamId}', true)
mountObservabilityRoutes('/api/v1', false)

// ============================================================================
// 10. CommsShield (Sites CRUD + Public Challenge/Mint/Verify + Widget JS)
// ============================================================================

const mountShieldRoutes = (prefix: string, checkTeamParam: boolean) => {
  route.get(`${prefix}/shield/sites`, withInfra({ scopes: READ, checkTeamParam }, p => listShieldSites(p)))
  route.post(`${prefix}/shield/sites`, withInfra({ scopes: FULL, forbidWhenSuspended: true, checkTeamParam }, async (p, req) => createShieldSite(p, await readJsonBody(req)))).skipCsrf()
  route.get(`${prefix}/shield/sites/{id}`, withInfra({ scopes: READ, checkTeamParam }, (p, req) => showShieldSite(p, param(req, 'id'))))
  route.patch(`${prefix}/shield/sites/{id}`, withInfra({ scopes: FULL, checkTeamParam }, async (p, req) => updateShieldSite(p, param(req, 'id'), await readJsonBody(req)))).skipCsrf()
  route.post(`${prefix}/shield/sites/{id}/rotate_secret`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => rotateShieldSecret(p, param(req, 'id')))).skipCsrf()
  route.delete(`${prefix}/shield/sites/{id}`, withInfra({ scopes: FULL, checkTeamParam }, (p, req) => deleteShieldSite(p, param(req, 'id')))).skipCsrf()
}
mountShieldRoutes('/api/v1/teams/{teamId}', true)
mountShieldRoutes('/api/v1', false)

route.post('/shield/v1/challenge', async req => createShieldChallenge(await readJsonBody(req))).skipCsrf().rateLimit(120, 'minute')
route.post('/shield/v1/mint', async req => mintShieldToken(await readJsonBody(req))).skipCsrf().rateLimit(120, 'minute')
route.post('/shield/v1/verify', req => handleShieldVerifyRoute(req)).skipCsrf().rateLimit(300, 'minute')
route.get('/shield.js', () => renderShieldWidgetScript(appOrigin()))

// ============================================================================
// 11. Streamable HTTP MCP Endpoint & Public Domain Health / Abuse Reporting
// ============================================================================

route.get('/mcp', req => handleMcpRequest(req as unknown as Request))
route.post('/mcp', req => handleMcpRequest(req as unknown as Request)).skipCsrf()

route.get('/api/public/domain-health', req => handleDomainHealthRoute(req)).rateLimit(30, 'minute')

route.post('/api/public/abuse', async req => submitPublicAbuseReport(await readJsonBody(req))).skipCsrf().rateLimit(10, 'minute')
route.post('/api/public/abuse/{token}', async req => submitPublicAbuseReport(await readJsonBody(req), param(req, 'token'))).skipCsrf().rateLimit(10, 'minute')
