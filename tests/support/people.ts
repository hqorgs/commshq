/** People who sign in: a member of a workspace at a role, and a client that asks as them. */
import type { FeatureTestClient } from '@stacksjs/testing/feature'
import { actingAs } from '@stacksjs/testing/feature'
import { route } from '@stacksjs/router'
import { insert } from './workspace'

let loaded: Promise<void> | undefined

/** Load every route the server loads, once for the process. */
export function loadRoutes(): Promise<void> {
  loaded ??= route.importRoutes()
  return loaded
}

export interface Person { id: number, as: FeatureTestClient }

export async function person(teamId: number, role: 'owner' | 'admin' | 'member' | 'viewer'): Promise<Person> {
  await loadRoutes()
  const id = await insert('users', { name: `A ${role}`, email: `${role}-${crypto.randomUUID().slice(0, 8)}@example.com`, password: 'x', email_verified_at: new Date().toISOString() })
  await insert('team_members', { team_id: teamId, user_id: id, role, status: 'active' })
  return { id, as: actingAs({ id }) }
}
