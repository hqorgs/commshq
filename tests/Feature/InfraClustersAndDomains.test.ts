/**
 * End-to-end tests for CommsHQ developer email infrastructure:
 * Tenants, Fixed-capacity Clusters, 24h Boosts, SMTP credentials, Planned Sends,
 * Scoped API Keys, IP/ASN Network Policies, Sending Domains (CNAME & BYO Ed25519),
 * and Deliverability Lab.
 */
import type { Person } from '../support/people'
import { beforeAll, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import { route } from '@stacksjs/router'
import { generateEd25519DkimKeyPair } from '../../app/Infra/primitives'
import { sqlRun } from '../../app/Support/sqlRun'
import { person } from '../support/people'
import { makeTeam, SETUP_TIMEOUT } from '../support/workspace'

let teamId: number
let owner: Person

beforeAll(async () => {
  await refreshDatabase()
  teamId = await makeTeam()
  await sqlRun('UPDATE teams SET kyc_status = ?, has_payment_method = ? WHERE id = ?', ['approved', true, teamId])
  owner = await person(teamId, 'owner')
}, SETUP_TIMEOUT)

describe('Tenants, fixed-capacity clusters, boosts, SMTP credentials & API keys', () => {
  let tenantId = ''
  let clusterId = ''
  let fullKey = ''
  let sendOnlyKey = ''

  it('creates and manages isolated sending tenants', async () => {
    const createRes = await owner.as.post('/api/v1/tenants', { name: 'Acme Brand', slug: 'acme-brand' })
    expect(createRes.status).toBe(201)
    const created = await createRes.json() as any
    tenantId = created.tenant?.id ?? created.id
    expect(tenantId).toBeTruthy()

    const listRes = await owner.as.get('/api/v1/tenants')
    expect(listRes.status).toBe(200)
    const listData = await listRes.json() as any
    const tenantList = Array.isArray(listData) ? listData : listData.tenants
    expect(tenantList.some((t: any) => t.id === tenantId)).toBe(true)

    const suspRes = await owner.as.post(`/api/v1/tenants/${tenantId}/suspend`, { reason: 'compliance check' })
    expect(suspRes.status).toBe(200)
    expect((await suspRes.json() as any).suspended).toBe(true)

    const resumeRes = await owner.as.post(`/api/v1/tenants/${tenantId}/resume`, {})
    expect(resumeRes.status).toBe(200)
    expect((await resumeRes.json() as any).suspended).toBe(false)
  })

  it('provisions a fixed-capacity cluster, buys a 24h boost, creates SMTP creds, and plans sends', async () => {
    const createRes = await owner.as.post('/api/v1/clusters', { name: 'Primary Transactional', plan: 'micro', tenant_id: tenantId })
    expect(createRes.status).toBe(201)
    const cluster = await createRes.json() as any
    clusterId = cluster.cluster?.id ?? cluster.id
    expect(clusterId).toBeTruthy()

    const boostRes = await owner.as.post(`/api/v1/clusters/${clusterId}/boost`, { target_plan: 'small' })
    expect(boostRes.status).toBe(201)
    const boostData = await boostRes.json() as any
    expect(boostData.boost || boostData.cluster).toBeTruthy()

    const autoRes = await owner.as.patch(`/api/v1/clusters/${clusterId}/auto_boost`, { enabled: true })
    expect(autoRes.status).toBe(200)

    const credRes = await owner.as.post(`/api/v1/clusters/${clusterId}/smtp_credentials`, { name: 'app-server' })
    expect(credRes.status).toBe(201)
    const credData = await credRes.json() as any
    const credObj = credData.smtp_credential ?? credData.credential ?? credData
    expect(credObj.password).toBeTruthy()
    expect(credObj.username).toBeTruthy()

    const planRes = await owner.as.post('/api/v1/planned_sends', {
      cluster_id: clusterId,
      name: 'Launch announcement',
      scheduled_for: new Date(Date.now() + 86_400_000).toISOString(),
      volume_per_hour: 5000,
    })
    expect(planRes.status).toBe(201)
    const planData = await planRes.json() as any
    expect(planData.assessment || planData.planned_send).toBeTruthy()
  })

  it('mints scoped Bearer API keys and enforces scope boundaries on /api/v1/whoami', async () => {
    const fullRes = await owner.as.post('/api/v1/api_keys', { name: 'Admin CI', scope: 'full_access' })
    expect(fullRes.status).toBe(201)
    const fullJson = await fullRes.json() as any
    fullKey = fullJson.token ?? fullJson.plaintext ?? fullJson.key
    expect(fullKey).toMatch(/^chq_full_/)

    const sendRes = await owner.as.post('/api/v1/api_keys', { name: 'Worker Send', scope: 'send_only' })
    expect(sendRes.status).toBe(201)
    const sendJson = await sendRes.json() as any
    sendOnlyKey = sendJson.token ?? sendJson.plaintext ?? sendJson.key
    expect(sendOnlyKey).toMatch(/^chq_send_/)

    const whoamiRes = await route.handleRequest(new Request('http://localhost/api/v1/whoami', { headers: { Authorization: `Bearer ${sendOnlyKey}` } }))
    expect(whoamiRes.status).toBe(200)
    expect((await whoamiRes.json() as any).scope).toBe('send_only')

    // send_only cannot list clusters
    const denied = await route.handleRequest(new Request('http://localhost/api/v1/clusters', { headers: { Authorization: `Bearer ${sendOnlyKey}` } }))
    expect(denied.status).toBe(403)
  })

  it('registers CNAME and BYO Ed25519 PEM sending domains and runs Deliverability Lab', async () => {
    const cnameRes = await owner.as.post('/api/v1/sending_domains', { domain: 'mail.acmetest.example', dkim_mode: 'cname' })
    expect(cnameRes.status).toBe(201)
    const cnameData = await cnameRes.json() as any
    const domainId = cnameData.sending_domain?.id ?? cnameData.id
    expect(domainId).toBeTruthy()

    const ed = generateEd25519DkimKeyPair()
    const byoRes = await owner.as.post('/api/v1/sending_domains', {
      domain: 'ed.acmetest.example',
      dkim_mode: 'byo_pem',
      selector: 'ed2026',
      private_key_pem: ed.privateKey,
    })
    expect(byoRes.status).toBe(201)
    const byoData = await byoRes.json() as any
    expect(JSON.stringify(byoData)).not.toContain('PRIVATE KEY')

    const labRes = await owner.as.post(`/api/v1/sending_domains/${domainId}/deliverability_test`, {})
    expect(labRes.status).toBe(201)
    const labData = await labRes.json() as any
    expect(labData.status).toBe('ready')
    expect(labData.report?.grade).toBeTruthy()

    const statusRes = await owner.as.get('/api/v1/status')
    expect(statusRes.status).toBe(200)
    const status = await statusRes.json() as any
    expect(status.kyc_status).toBe('approved')
    expect(Array.isArray(status.clusters_at_cap)).toBe(true)
  })
})
