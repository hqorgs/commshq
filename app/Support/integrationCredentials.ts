import type { Connector } from './integrationConnectors'
import { db } from '@stacksjs/database'
import AuditEvent from '../Models/AuditEvent'
import IntegrationCredential from '../Models/IntegrationCredential'
import { CONNECTION_NAME, lastFourOf } from './integrationConnectors'

export interface StoredCredential { id: number, provider: string, last_four: string | null, rotated_at: string | null, created_at: string }

/**
 * Store, or replace, the credential a workspace uses for one service, whether
 * it was pasted in or handed over by the service's own sign-in.
 *
 * The secret goes in through `forceCreate`, the write the model encrypts, and
 * it never comes back: the answer carries the provider, the last four
 * characters and the dates. A workspace holds one credential per service, since
 * `credentialFor` reads the first it finds, so storing again replaces the old
 * one instead of adding a second that might or might not be used.
 *
 * Profiles of that service that were waiting for a credential, or had stopped
 * because the old one no longer worked, are put back in the polling queue.
 */
export async function storeCredential(input: { teamId: number, userId: number, connector: Connector, secret: string }): Promise<StoredCredential> {
  const { teamId, connector, secret } = input
  const now = new Date().toISOString()
  const previous = await db.selectFrom('integration_credentials' as any)
    .select(['id'] as any)
    .where('team_id' as any, '=', teamId)
    .where('provider' as any, '=', connector.provider)
    .execute() as { id: number }[]

  const created = await IntegrationCredential.forceCreate({
    team_id: teamId,
    provider: connector.provider,
    // The unique index is (team, provider, name); a stamped name lets the
    // new row exist before the old one is removed, so a failed write never
    // leaves the workspace with no credential.
    name: previous.length > 0 ? `${CONNECTION_NAME} ${now}` : CONNECTION_NAME,
    encryptedValue: secret,
    lastFour: lastFourOf(secret),
    rotatedAt: previous.length > 0 ? now : null,
  } as any)
  const id = Number(created.id)

  if (previous.length > 0) {
    await db.deleteFrom('integration_credentials' as any)
      .where('team_id' as any, '=', teamId)
      .where('provider' as any, '=', connector.provider)
      .where('id' as any, '!=', id)
      .execute()
    await db.updateTable('integration_credentials' as any).set({ name: CONNECTION_NAME } as any)
      .where('id' as any, '=', id).where('team_id' as any, '=', teamId).execute()
  }

  await db.updateTable('monitored_profiles' as any).set({ status: 'active', next_poll_at: now, consecutive_failures: 0, last_error: null, updated_at: now } as any)
    .where('team_id' as any, '=', teamId)
    .where('platform' as any, '=', connector.platform)
    .where('status' as any, 'in', ['unconfigured', 'error'])
    .execute()

  await AuditEvent.forceCreate({
    team_id: teamId,
    user_id: input.userId,
    action: previous.length > 0 ? 'integration_credential.rotated' : 'integration_credential.stored',
    subjectType: 'IntegrationCredential',
    subjectId: String(id),
    // The provider, never any part of the secret.
    metadata: JSON.stringify({ provider: connector.provider }),
    occurredAt: now,
  })

  return { id, provider: connector.provider, last_four: lastFourOf(secret), rotated_at: previous.length > 0 ? now : null, created_at: now }
}
