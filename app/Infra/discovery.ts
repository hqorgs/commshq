import { appOrigin } from '../Hq/service'
import { commshqMcpServerCard } from '../Mcp/server'

/**
 * Machine-readable agent & developer discovery responses served by `routes/agent-discovery.ts`.
 */

function textResponse(content: string, contentType = 'text/plain; charset=utf-8'): Response {
  return new Response(content, {
    status: 200,
    headers: { 'content-type': contentType, 'cache-control': 'public, max-age=300' },
  })
}

export function serveMcpServerCard(): Response {
  return textResponse(JSON.stringify(commshqMcpServerCard(), null, 2), 'application/json; charset=utf-8')
}

export function serveApiCatalog(): Response {
  const origin = appOrigin()
  const catalog = {
    linkset: [{
      anchor: `${origin}/api/v1`,
      'service-desc': [{ href: `${origin}/openapi.json`, type: 'application/openapi+json' }],
      'service-doc': [{ href: `${origin}/docs`, type: 'text/html' }],
      'status': [{ href: `${origin}/api/v1/status`, type: 'application/json' }],
    }],
  }
  return textResponse(JSON.stringify(catalog, null, 2), 'application/linkset+json; charset=utf-8')
}

export function serveOpenApiJson(): Response {
  const origin = appOrigin()
  const doc = {
    openapi: '3.1.0',
    info: {
      title: 'CommsHQ Developer Email Infrastructure API',
      version: '1.0.0',
      description: 'Fixed-capacity transactional and bulk email clusters, dedicated IPs, named IP pools, hosted and verified-domain agent inboxes with live SSE, triple-engine hosted templates, pre-send email firewall, CommsShield anti-bot verification, and Streamable HTTP MCP.',
    },
    servers: [{ url: origin }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', description: 'Scoped API key: chq_send_, chq_read_, chq_supp_, or chq_full_.' },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/v1/whoami': { get: { summary: 'Inspect authenticated API key scope and team readiness' } },
      '/api/v1/status': { get: { summary: 'Get full team sending status, clusters, domains, and KYC state' } },
      '/api/v1/emails': { post: { summary: 'Send a transactional email (supports templates, sandbox, idempotency)' } },
      '/api/v1/emails/bulk': {
        post: { summary: 'Queue a bulk send (up to 10,000 recipients per request)' },
        get: { summary: 'List bulk sends' },
      },
      '/api/inject/v1': { post: { summary: 'HTTP SMTP injection with Basic Auth cluster credentials' } },
      '/api/v1/tenants': { get: { summary: 'List sending tenants' }, post: { summary: 'Create sending tenant' } },
      '/api/v1/clusters': { get: { summary: 'List fixed-capacity sending clusters' }, post: { summary: 'Provision sending cluster' } },
      '/api/v1/sending_domains': { get: { summary: 'List sending domains' }, post: { summary: 'Register sending domain (CNAME or BYO RSA/Ed25519 PEM)' } },
      '/api/v1/network/ips': { get: { summary: 'List dedicated sending IPs' }, post: { summary: 'Acquire or assign dedicated IP' } },
      '/api/v1/ip_pools': { get: { summary: 'List named IP pools' }, post: { summary: 'Create transactional or marketing IP pool' } },
      '/api/v1/email_firewall': { get: { summary: 'Get pre-send email firewall policy' }, patch: { summary: 'Update pre-send email firewall checks' } },
      '/api/v1/suppressions': { get: { summary: 'List suppressed recipients' }, post: { summary: 'Add suppression' } },
      '/api/v1/inboxes': { get: { summary: 'List hosted and verified-domain inboxes' }, post: { summary: 'Create inbox' } },
      '/api/v1/inboxes/{id}/stream': { get: { summary: 'Live Server-Sent Events stream of incoming mail' } },
      '/api/v1/inboxes/{id}/inbound_messages/{msgId}/reply': { post: { summary: 'Send a one-call threaded reply' } },
      '/api/v1/templates': { get: { summary: 'List hosted Liquid/STX/Blocks templates' }, post: { summary: 'Create template' } },
      '/api/v1/webhooks': { get: { summary: 'List outbound delivery webhooks' }, post: { summary: 'Create delivery webhook' } },
      '/api/v1/events': { get: { summary: 'Query granular message events with rule-group filters' } },
      '/api/v1/recipients': { get: { summary: 'Recipient lookup with classified bounce explanations' } },
      '/api/v1/analytics': { get: { summary: '6-dimension delivery analytics and anomaly detection' } },
      '/api/v1/shield/sites': { get: { summary: 'List CommsShield anti-bot sites' }, post: { summary: 'Create CommsShield site' } },
      '/shield/v1/verify': { post: { summary: 'Redeem and verify a single-use CommsShield token' } },
      '/api/public/domain-health': { get: { summary: 'Public A+ to F email domain DNS health grader' } },
      '/mcp': { post: { summary: 'Streamable HTTP MCP endpoint (40+ scoped tools, prompts, resources)' } },
    },
  }
  return textResponse(JSON.stringify(doc, null, 2), 'application/openapi+json; charset=utf-8')
}

export function serveOpenApiYaml(): Response {
  const origin = appOrigin()
  const yaml = `openapi: 3.1.0\ninfo:\n  title: CommsHQ Developer Email Infrastructure API\n  version: 1.0.0\nservers:\n  - url: ${origin}\n# Full JSON specification available at ${origin}/openapi.json\n`
  return textResponse(yaml, 'application/yaml; charset=utf-8')
}

export function serveLlmsTxt(): Response {
  const origin = appOrigin()
  const content = `# CommsHQ

> Full-stack email infrastructure, fixed-capacity sending clusters, dedicated IPs, agent inboxes, hosted templates, CommsShield anti-bot protection, and multi-channel communications (Email, SMS, Push, Webhooks, Automations).

## Quick Links
- OpenAPI 3.1 Spec: ${origin}/openapi.json
- MCP Streamable HTTP Endpoint: ${origin}/mcp
- MCP Server Card: ${origin}/.well-known/mcp-server-card
- Agent Skill Instructions: ${origin}/skill.md
- Authentication Guide: ${origin}/auth.md
- Public Domain Health Checker: ${origin}/api/public/domain-health?domain=example.com

## Key Capabilities
- Fixed-capacity rolling 30-day clusters from $4/mo (Nano: 250/hr, 45k/mo) to $449/mo (XL: 500k/hr, 90M/mo) with 24-hour boosts from $2 and zero per-email overages
- Dedicated sending IPs at $19/mo flat forever (14-day automatic warmup curves, transactional and marketing IP pools, DNSBL monitoring); extra shared IPs $9/mo
- Free 7-day outbound .eml archive and 5 GB hosted agent inbox storage included on every cluster; MIT open-source self-hosting for $0
- Multi-tenant isolation, BYO RSA/Ed25519 DKIM keys, dual-signing, DMARC RUA ingestion
- Pre-send Email Firewall (temp providers, free providers, plus addressing, role addresses, no MX)
- Hosted agent inboxes on inbound.commshq.org with Conversation Threads, One-Call Threaded Reply, and Live SSE
- Triple-engine hosted templates (Liquid, STX, visual Blocks) with Global CSS inlining and immutable published versions
- CommsShield invisible anti-bot and fake-signup verification included free (adaptive PoW, email checks, passkey/liveness step-up)
- Google Business Profile, Google Places, and Yelp review monitoring with direct Google review replies and threshold alerts
- Drop-in compatibility headers: X-CommsHQ-*, X-Capsule-*, and X-SMTPAPI
`
  return textResponse(content, 'text/plain; charset=utf-8')
}

export function serveSkillMd(): Response {
  const origin = appOrigin()
  const md = `---
name: commshq
description: Operate CommsHQ email infrastructure, agent inboxes, domains, templates, CommsShield, and delivery diagnostics via REST or MCP.
---

# CommsHQ Agent Skill

Connect directly to the Streamable HTTP MCP endpoint at \`${origin}/mcp\` with \`Authorization: Bearer <COMMSHQ_API_KEY>\`.

## Scopes
- \`chq_send_*\`: send transactional/bulk email, reply to inbox messages, inspect own bulk sends.
- \`chq_read_*\`: inspect status, clusters, domains, inboxes, events, and 6-dimension analytics.
- \`chq_supp_*\`: recipient lookup ("why didn't this user get my email?"), PII-masked events, suppressions, support tickets.
- \`chq_full_*\`: full infrastructure administration (clusters, IPs, pools, domains, templates, webhooks, CommsShield).

## Recommended Workflows
1. Check readiness with \`get_team_status\` or \`GET /api/v1/status\`.
2. Verify DNS with \`check_public_domain_health\` or \`verify_sending_domain\`.
3. Provision an agent mailbox with \`create_inbox\`, stream mail on \`GET /api/v1/inboxes/{id}/stream\`, and answer with \`reply_to_inbox_message\`.
4. Diagnose missing emails in one call via \`lookup_recipient\`.
`
  return textResponse(md, 'text/markdown; charset=utf-8')
}

export function serveAuthMd(): Response {
  const origin = appOrigin()
  const md = `# CommsHQ Authentication

## API Keys (Bearer Token)
Send \`Authorization: Bearer <key>\` on all \`/api/v1/*\` and \`/mcp\` requests.

| Prefix | Scope | Intended Use |
|---|---|---|
| \`chq_send_\` | \`send_only\` | Application servers and send workers |
| \`chq_read_\` | \`read_only\` | Dashboards, monitoring, CI checks |
| \`chq_supp_\` | \`support\` | Customer support tools (4-digit PII masked, access-logged) |
| \`chq_full_\` | \`full_access\` | Infrastructure provisioning and administration |

## HTTP SMTP Injection
POST \`${origin}/api/inject/v1\` using HTTP Basic Auth with your cluster SMTP credential username and password.

## Webhook Verification
Verify \`X-CommsHQ-Signature: sha256=<hex>\` using HMAC-SHA256 over the raw request body with your webhook secret.
`
  return textResponse(md, 'text/markdown; charset=utf-8')
}
