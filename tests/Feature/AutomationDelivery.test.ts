/**
 * Automation runs, walked by the real job against real tables. Only the mail
 * server and the SMS provider are stood in for.
 */
import type { FakeMailServer, FakeTwilio } from '../support/workspace'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { refreshDatabase } from '@stacksjs/testing/database'
import ProcessAutomationRun, { HOLD_DAYS, MAX_SEND_ATTEMPTS } from '../../app/Jobs/ProcessAutomationRun'
import { sqlRun } from '../../app/Support/sqlRun'
import { addContact, fakeMailServer, fakeTwilio, insert, makeTeam, now, one, setAllowance, used, verifyDomain, SETUP_TIMEOUT } from '../support/workspace'

let server: FakeMailServer
let twilio: FakeTwilio
let teamId: number
let senderId: number
let domainId: number

beforeAll(async () => {
  await refreshDatabase()
  server = fakeMailServer()
  twilio = fakeTwilio()
}, SETUP_TIMEOUT)

afterAll(() => {
  server.restore()
  twilio.restore()
})

beforeEach(async () => {
  server.sent = []
  server.answer = () => ({ success: true })
  twilio.sent = []
  teamId = await makeTeam()
  domainId = await verifyDomain(teamId, `auto${teamId}.example`)
  senderId = await insert('sender_identities', { team_id: teamId, channel: 'email', name: 'Shop', address: `hi@auto${teamId}.example`, status: 'verified' })
  await setAllowance(teamId, 'emails', 100)
  await setAllowance(teamId, 'sms_segments', 100)
})

const mail = (id: string) => ({ id, type: 'send_email', config: { subject: `Subject ${id}`, body: 'Hello.' } })
const wait = (id: string) => ({ id, type: 'delay', config: { seconds: 3600 } })

async function startRun(nodes: unknown[], contactId: number): Promise<number> {
  const graph = JSON.stringify({ sender_identity_id: senderId, nodes, edges: [] })
  const automationId = await insert('automations', { team_id: teamId, name: 'Welcome', status: 'active', version: 1, trigger: '{"type":"subscriber_joined"}', graph })
  await insert('automation_versions', { team_id: teamId, automation_id: automationId, version: 1, graph, checksum: 'x', published_by: 1, published_at: now() })
  return insert('automation_runs', { team_id: teamId, automation_id: automationId, status: 'queued', version: 1, subject_type: 'contact', subject_id: String(contactId), context: '{}', idempotency_key: crypto.randomUUID() })
}

const work = (runId: number): Promise<any> => (ProcessAutomationRun as any).handle({ runId, teamId })
const runRow = (id: number) => one('SELECT * FROM automation_runs WHERE id = ?', [id])
const stepRow = (runId: number, node: string) => one('SELECT * FROM automation_step_runs WHERE automation_run_id = ? AND node_id = ?', [runId, node])
const makeDue = (runId: number) => sqlRun('UPDATE automation_step_runs SET available_at = ? WHERE automation_run_id = ?', [now(-1000), runId])

describe('an automation run', () => {
  it('sends, waits, and sends again, counting each email', async () => {
    const run = await startRun([mail('a'), wait('b'), mail('c')], await addContact(teamId, { email: 'ann@example.com' }))
    expect((await work(run)).waiting).toBe('b')
    expect(server.sent.map(message => message.subject)).toEqual(['Subject a'])
    expect(await used(teamId, 'emails')).toBe(1)
    const step = await stepRow(run, 'a')
    // A bounce names the step it belongs to, and comes back to CommsHQ.
    expect(server.sent[0]!.headers['X-CommsHQ-Message']).toBe(step.uuid)
    expect(server.sent[0]!.envelopeFrom).not.toContain(`auto${teamId}`)

    await makeDue(run)
    expect(await work(run)).toEqual({ completed: true })
    expect(server.sent.map(message => message.subject)).toEqual(['Subject a', 'Subject c'])
    expect(await used(teamId, 'emails')).toBe(2)
  })

  it('holds a message while the allowance is spent, using up no attempt', async () => {
    await setAllowance(teamId, 'emails', 5, 5)
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'ann@example.com' }))
    for (let i = 0; i < MAX_SEND_ATTEMPTS + 2; i++) {
      expect((await work(run)).held).toBe('a')
      await makeDue(run)
    }
    expect(await stepRow(run, 'a')).toMatchObject({ status: 'waiting', attempt: 1, error: 'This workspace has used its email allowance for this month' })
    await setAllowance(teamId, 'emails', 100)
    expect(await work(run)).toEqual({ completed: true })
    expect(server.sent).toHaveLength(1)
  })

  it('holds a message while its domain is not verified, and gives up after two weeks', async () => {
    await sqlRun('UPDATE sender_domains SET status = ? WHERE id = ?', ['failed', domainId])
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'ann@example.com' }))
    expect((await work(run)).held).toBe('a')
    await sqlRun('UPDATE automation_step_runs SET started_at = ?, available_at = ? WHERE automation_run_id = ?', [now(-(HOLD_DAYS + 1) * 86_400_000), now(-1000), run])
    expect(await work(run)).toEqual({ failed: 'a' })
    expect((await runRow(run)).status).toBe('failed')
    expect((await one('SELECT error_class FROM automation_dead_letters WHERE automation_run_id = ?', [run])).error_class).toBe('HeldTooLong')
  })

  it('backs off on a passing failure, and gives up after the last attempt', async () => {
    server.answer = () => ({ success: false, message: 'Connection refused' })
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'ann@example.com' }))
    for (let i = 1; i < MAX_SEND_ATTEMPTS; i++) {
      expect((await work(run)).retrying).toBe('a')
      await makeDue(run)
    }
    expect(await work(run)).toEqual({ failed: 'a' })
    expect(await used(teamId, 'emails')).toBe(0)
    expect((await one('SELECT status, attempts FROM automation_dead_letters WHERE automation_run_id = ?', [run]))).toMatchObject({ status: 'open', attempts: MAX_SEND_ATTEMPTS })
  })

  it('does not try a refused address again', async () => {
    server.answer = () => ({ success: false, message: '550 5.1.1 No such user' })
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'gone@example.com' }))
    expect(await work(run)).toEqual({ failed: 'a' })
  })

  it('does not send a second time what a dead worker may have sent', async () => {
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'ann@example.com' }))
    await insert('automation_step_runs', { team_id: teamId, automation_run_id: run, node_id: 'a', type: 'send_email', status: 'running', attempt: 1, idempotency_key: crypto.randomUUID(), input: '{}', started_at: now(-20 * 60_000) })
    expect(await work(run)).toEqual({ review: 'a' })
    expect(server.sent).toHaveLength(0)
    expect((await one('SELECT error_class FROM automation_dead_letters WHERE automation_run_id = ?', [run])).error_class).toBe('UnknownOutcome')
  })

  it('ends for somebody who no longer agrees to email', async () => {
    const run = await startRun([mail('a')], await addContact(teamId, { email: 'left@example.com', consent: false }))
    expect(await work(run)).toEqual({ cancelled: 'consent' })
    expect(server.sent).toHaveLength(0)
  })

  it('skips a text to somebody with no number, and goes on', async () => {
    const run = await startRun([{ id: 't', type: 'send_sms', config: { body: 'Hi' } }, mail('a')], await addContact(teamId, { email: 'ann@example.com' }))
    expect(await work(run)).toEqual({ completed: true })
    expect(twilio.sent).toHaveLength(0)
    expect(server.sent).toHaveLength(1)
  })
})
