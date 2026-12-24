/**
 * What the person may do in the open workspace, so a page offers only the
 * controls the server will not refuse.
 *
 * A viewer looks and changes nothing. A member does the day-to-day work. An
 * owner or admin also decides what the workspace sends from, connects to and
 * records as income. The server holds every one of those rules itself; this
 * only decides which buttons are worth showing.
 */
import { WORKSPACES_ENDPOINT } from './workspace-switch'

export interface WorkspaceAccess {
  write: boolean
  manage: boolean
}

/** Before the answer arrives nothing is offered, so a button never appears and then goes. */
export const NO_ACCESS: WorkspaceAccess = { write: false, manage: false }

/** When the role cannot be read, everything is offered: the server refuses what it must, and says why. */
const UNKNOWN: WorkspaceAccess = { write: true, manage: true }

export function toWorkspaceAccess(body: unknown): WorkspaceAccess {
  const data = (body as { data?: { activeId?: unknown, workspaces?: unknown } } | null)?.data
  const rows = Array.isArray(data?.workspaces) ? data.workspaces as Array<Record<string, unknown>> : []
  const role = String(rows.find(row => Number(row.id) === Number(data?.activeId))?.role ?? '').toLowerCase()
  if (!role)
    return UNKNOWN
  return { write: role !== 'viewer', manage: role === 'owner' || role === 'admin' }
}

export async function readWorkspaceAccess(): Promise<WorkspaceAccess> {
  try {
    const response = await fetch(WORKSPACES_ENDPOINT, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    return response.ok ? toWorkspaceAccess(await response.json()) : UNKNOWN
  }
  catch {
    return UNKNOWN
  }
}
