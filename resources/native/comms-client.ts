import type { LocalDiscoverySnapshot } from './desktop-sync'
import {
  deleteLocalProject,
  fetchLocalDiscoverySnapshot,
  notifyOtherWindows,
  openNativeSettingsWindow,
  readCraftStorage,
  saveDesktopDiscoverySettings,
  writeCraftStorage,
} from './desktop-sync'
import { forgetReadKey, keepReadKey, readKeyOf, readKeyStored } from './key-store'

export interface CommsProfile {
  id: string
  name: string
  url: string
  readKey: string
  source?: 'saved' | 'stacks' | 'env'
  /** The workspace the key opens, as the server names it. Two workspaces can share a host and a name. */
  workspaceId?: string
  localPath?: string
  envFile?: string
  createdAt: string
}

export interface CommsDomain {
  domain: string
  status: string
  verifiedAt?: string | null
  lastCheckedAt?: string | null
}

export interface CommsSend {
  id: string
  from: string
  subject: string
  status: string
  recipientCount: number
  authenticated?: boolean
  createdAt?: string | null
}

export interface CommsWorkspace {
  id: string
  name: string
}

export interface CommsSummary {
  workspace: CommsWorkspace | null
  sent: number
  delivered: number
  bounced: number
  suppressed: number
  contacts: number
  activeContacts: number
  deliveryRate: number | null
  bounceRate: number | null
  domains: CommsDomain[]
  recentSends: CommsSend[]
}

export interface CommsUsageMeter {
  label: string
  used: number
  limit: number | null
  unit?: string
}

export interface CommsConnectSession {
  host: string
  code: string
  /** What the person types on the approval page, to show the request is theirs. */
  confirmCode: string
  approveUrl: string
  /** When to stop asking, in epoch milliseconds. */
  expiresAt: number
}

/** The server does not know this read key any more. Asking again cannot help. */
export class CommsKeyRejectedError extends Error {
  constructor() {
    super('CommsHQ no longer accepts this read key. Connect the workspace again in Settings.')
    this.name = 'CommsKeyRejectedError'
  }
}

export const DEFAULT_COMMS_URL = 'https://commshq.org'
const STORAGE_KEY = 'commshq.native.profiles.v1'
const REQUEST_TIMEOUT_MS = 15_000
/** How long the server keeps an unapproved connect code. */
const CONNECT_TTL_MS = 10 * 60_000

interface StoredProfiles {
  activeId: string
  profiles: CommsProfile[]
}

function craftHandle(): any {
  return (globalThis as Record<string, any>).craft ?? null
}

export function normalizeCommsHost(raw: string | undefined | null): string {
  const trimmed = String(raw ?? '').trim() || DEFAULT_COMMS_URL
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  const parsed = new URL(withProto)
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
    throw new Error('URL must start with https:// or http://')
  return parsed.origin
}

export function maskCommsKey(key: string): string {
  const k = key.trim()
  if (k.length <= 12)
    return k ? `${k.slice(0, 4)}...` : ''
  return `${k.slice(0, 10)}...${k.slice(-4)}`
}

/**
 * The connected workspaces, each with its read key from the Keychain.
 *
 * An earlier version kept the keys in this record. Those are moved to the
 * Keychain here, and only leave the record once the Keychain has them.
 */
export function loadProfiles(): StoredProfiles {
  const raw = readCraftStorage(STORAGE_KEY)
  if (!raw)
    return { activeId: '', profiles: [] }
  try {
    const parsed = JSON.parse(raw) as Partial<StoredProfiles>
    const stored = Array.isArray(parsed.profiles) ? parsed.profiles.filter(p => p && p.id && p.url) : []
    for (const p of stored) {
      if (p.readKey && !readKeyStored(p.id))
        keepReadKey(p.id, p.readKey, () => saveProfiles(loadProfiles()))
    }
    // One whose key cannot be read stays listed, so saving never drops it: it asks to be connected again.
    const profiles = stored.map(p => ({ ...p, readKey: readKeyOf(p.id) || p.readKey || '' }))
    const activeId = parsed.activeId && profiles.some(p => p.id === parsed.activeId)
      ? parsed.activeId
      : (profiles[0]?.id ?? '')
    return { activeId, profiles }
  }
  catch {
    return { activeId: '', profiles: [] }
  }
}

/** Save the workspaces. Their keys are written to the Keychain, never to this record. */
export function saveProfiles(store: StoredProfiles): void {
  const before = storedRecord()
  const profiles = store.profiles.map((profile) => {
    if (profile.readKey && readKeyOf(profile.id) !== profile.readKey)
      keepReadKey(profile.id, profile.readKey)
    const { readKey: _readKey, ...rest } = profile
    // A key an earlier version left here stays until the Keychain holds it.
    const legacy = before.get(profile.id)
    return legacy && !readKeyStored(profile.id) ? { ...rest, readKey: legacy } : rest
  })
  writeCraftStorage(STORAGE_KEY, JSON.stringify({ activeId: store.activeId, profiles }))
}

/** The keys an earlier version wrote into the record, by workspace. */
function storedRecord(): Map<string, string> {
  try {
    const parsed = JSON.parse(readCraftStorage(STORAGE_KEY) ?? '{}') as Partial<StoredProfiles>
    return new Map((parsed.profiles ?? []).filter(p => p?.id && p.readKey).map(p => [p.id, p.readKey]))
  }
  catch {
    return new Map()
  }
}

export function activeProfile(): CommsProfile | null {
  const store = loadProfiles()
  return store.profiles.find(p => p.id === store.activeId) ?? store.profiles[0] ?? null
}

let lastId = 0
/** Never the host or the name: two workspaces can share both. */
function newProfileId(): string {
  lastId = Math.max(Date.now(), lastId + 1)
  return `comms-${lastId.toString(36)}`
}

export function upsertProfile(input: { url: string, readKey: string, name?: string, workspace?: CommsWorkspace | null }): CommsProfile {
  const url = normalizeCommsHost(input.url)
  const readKey = input.readKey.trim()
  const workspaceId = input.workspace?.id
  const name = (input.name ?? '').trim() || input.workspace?.name || new URL(url).hostname
  const store = loadProfiles()
  // Signing in again issues a new key for the same workspace: it replaces the old one.
  const existing = store.profiles.find(p => p.url === url
    && (p.readKey === readKey || (workspaceId !== undefined && p.workspaceId === workspaceId && isSavedProfile(p))))
  const profile: CommsProfile = existing ?? { id: newProfileId(), name, url, readKey, createdAt: new Date().toISOString() }
  Object.assign(profile, { name, readKey, source: 'saved', ...(workspaceId === undefined ? {} : { workspaceId }) })
  if (!existing)
    store.profiles.push(profile)
  store.activeId = profile.id
  saveProfiles(store)
  // Another window reads the key from the Keychain, so it is told once the key is there.
  keepReadKey(profile.id, readKey, () => notifyOtherWindows({ type: 'hq:sync', reason: 'saved' }))
  return profile
}

export function selectProfile(id: string): CommsProfile | null {
  const store = loadProfiles()
  const target = store.profiles.find(p => p.id === id)
  if (!target)
    return null
  store.activeId = target.id
  saveProfiles(store)
  notifyOtherWindows({ type: 'hq:sync', reason: 'selected' })
  return target
}

/** Connected by hand or in the browser, so removable here. A discovered one lives in its project's files. */
export function isSavedProfile(profile: Pick<CommsProfile, 'source'>): boolean {
  return !profile.source || profile.source === 'saved'
}

export function removeProfile(id?: string): void {
  const store = loadProfiles()
  const targetId = id || store.activeId
  store.profiles = store.profiles.filter(p => p.id !== targetId)
  if (store.activeId === targetId)
    store.activeId = store.profiles[0]?.id ?? ''
  saveProfiles(store)
  if (targetId)
    forgetReadKey(targetId)
  notifyOtherWindows({ type: 'hq:sync', reason: 'removed' })
}

/**
 * Bring the workspaces found on this Mac together with the saved ones.
 *
 * The app owns the saved ones. An earlier version also gave them to the local
 * agent, which kept the key in a file and brought a removed workspace back on
 * the next sync, so any the agent still holds are taken over and deleted there.
 */
export function mergeDiscoveredProfiles(snapshot: LocalDiscoverySnapshot): StoredProfiles {
  const existing = loadProfiles()
  const same = (a: { url: string, readKey: string }, b: { url: string, readKey: string }): boolean => a.url === b.url && a.readKey === b.readKey
  const merged = existing.profiles.filter(isSavedProfile)

  for (const raw of snapshot.profiles) {
    if (!raw.id || !raw.url || !raw.readKey)
      continue
    const known = merged.find(p => same(p, raw))
    if (known) {
      known.localPath ??= raw.localPath
      known.envFile ??= raw.envFile
    }
    else {
      // Two projects of one name on one host are given the same id by the agent.
      let id = raw.source === 'saved' ? newProfileId() : raw.id
      for (let n = 2; merged.some(p => p.id === id); n++)
        id = `${raw.id}#${n}`
      merged.push({
        id,
        name: raw.name,
        url: raw.url,
        readKey: raw.readKey,
        source: raw.source ?? 'env',
        localPath: raw.localPath,
        envFile: raw.envFile,
        createdAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
      })
    }
  }

  const wasActive = existing.profiles.find(p => p.id === existing.activeId) ?? snapshot.profiles.find(p => p.id === snapshot.activeProfileId)
  const activeId = (wasActive && merged.find(p => p.id === wasActive.id || same(p, wasActive))?.id) || (merged[0]?.id ?? '')
  const next: StoredProfiles = { activeId, profiles: merged }
  saveProfiles(next)

  for (const gone of existing.profiles) {
    if (!merged.some(p => p.id === gone.id))
      forgetReadKey(gone.id)
  }
  for (const raw of snapshot.profiles) {
    const owned = raw.source === 'saved' && merged.find(p => same(p, raw))
    if (owned)
      keepReadKey(owned.id, owned.readKey, () => void deleteLocalProject(raw.id))
  }
  return next
}

export async function syncLocalCommsProjects(forceRescan = false): Promise<{
  store: StoredProfiles
  snapshot: LocalDiscoverySnapshot
}> {
  const snapshot = await fetchLocalDiscoverySnapshot(forceRescan)
  if (!snapshot.agentAvailable)
    return { store: loadProfiles(), snapshot }
  return { store: mergeDiscoveredProfiles(snapshot), snapshot }
}

export async function updateCommsDiscoverySettings(input: {
  autoScan?: boolean
  scanRoots?: string[]
  refreshIntervalSec?: number
  resetRoots?: boolean
}): Promise<{ store: StoredProfiles, snapshot: LocalDiscoverySnapshot }> {
  const snapshot = await saveDesktopDiscoverySettings(input)
  const store = snapshot.agentAvailable ? mergeDiscoveredProfiles(snapshot) : loadProfiles()
  notifyOtherWindows({ type: 'hq:sync', reason: 'settings' })
  return { store, snapshot }
}

export function openCommsSettings(pane?: string): boolean {
  return openNativeSettingsWindow('CommsHQ', pane)
}

export function triggerHaptic(kind: 'selection' | 'success' | 'error' = 'selection'): void {
  try {
    const haptics = craftHandle()?.haptics
    if (!haptics)
      return
    if (kind === 'selection' && haptics.selection)
      haptics.selection()
    else if (kind === 'success' && haptics.notification)
      haptics.notification('success')
    else if (kind === 'error' && haptics.notification)
      haptics.notification('error')
  }
  catch {}
}

export function openExternalUrl(url: string): void {
  try {
    const craft = craftHandle()
    if (craft?.browser?.open) {
      craft.browser.open(url)
      return
    }
    if (craft?.shell?.openExternal) {
      craft.shell.openExternal(url)
      return
    }
    if (typeof window !== 'undefined' && window.open)
      window.open(url, '_blank')
  }
  catch {}
}

export function readEventText(e: unknown): string {
  if (typeof e === 'string')
    return e
  const obj = e as { value?: string, text?: string, target?: { value?: string } } | null
  return String(obj?.value ?? obj?.text ?? obj?.target?.value ?? '')
}

async function request(url: string, init: RequestInit, fetcher: typeof fetch): Promise<{ ok: boolean, status: number, body: any }> {
  let res: Response
  try {
    res = await fetcher(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  }
  catch (err) {
    const name = err instanceof Error ? err.name : ''
    throw new Error(name === 'TimeoutError' || name === 'AbortError'
      ? 'CommsHQ took too long to answer. Try again in a moment.'
      : `Could not reach ${new URL(url).hostname}. Check your connection.`)
  }
  const body = await res.json().catch(() => null)
  return { ok: res.ok, status: res.status, body }
}

async function apiGet(host: string, path: string, readKey: string, fetcher: typeof fetch): Promise<any> {
  if (!readKey)
    throw new CommsKeyRejectedError()
  const res = await request(`${host}${path}`, {
    headers: { Authorization: `Bearer ${readKey}`, Accept: 'application/json' },
  }, fetcher)
  if (res.status === 401)
    throw new CommsKeyRejectedError()
  if (!res.ok || res.body === null)
    throw new Error(res.ok ? 'CommsHQ sent an answer this app could not read.' : `CommsHQ could not answer (HTTP ${res.status}).`)
  return res.body
}

const METER_LABELS: Record<string, string> = {
  emails: 'Emails',
  sms: 'Text messages',
  contacts: 'Contacts',
  ai_generations: 'AI drafts',
  custom_domains: 'Custom domains',
}

function meterLabel(key: string): string {
  return METER_LABELS[key] ?? `${key.charAt(0).toUpperCase()}${key.slice(1)}`.replace(/_/g, ' ')
}

/** `GET /api/v1/usage`: a list of `{ meter, used, limit }`, where no limit is null. */
export function parseUsageMeters(payload: unknown): CommsUsageMeter[] {
  if (!Array.isArray(payload))
    return []
  return payload.filter(m => m?.meter).map(m => ({
    label: meterLabel(String(m.meter)),
    used: Number(m.used) || 0,
    limit: m.limit === null || m.limit === undefined ? null : Number(m.limit) || 0,
  }))
}

/** `GET /api/v1/summary`. */
export function parseSummary(s: any): CommsSummary {
  return {
    workspace: s.workspace?.id ? { id: String(s.workspace.id), name: String(s.workspace.name ?? '') } : null,
    sent: Number(s.sent ?? 0) || 0,
    delivered: Number(s.delivered ?? 0) || 0,
    bounced: Number(s.bounced ?? 0) || 0,
    suppressed: Number(s.suppressed ?? 0) || 0,
    contacts: Number(s.contacts ?? 0) || 0,
    activeContacts: Number(s.activeContacts ?? 0) || 0,
    deliveryRate: s.deliveryRate != null ? Number(s.deliveryRate) : null,
    bounceRate: s.bounceRate != null ? Number(s.bounceRate) : null,
    domains: Array.isArray(s.domains) ? s.domains : [],
    recentSends: Array.isArray(s.recentSends) ? s.recentSends : [],
  }
}

/** Check a read key with the server, and save the workspace it opens. */
export async function verifyAndSaveKey(
  urlInput: string,
  readKey: string,
  name?: string,
  fetcher: typeof fetch = globalThis.fetch,
): Promise<{ profile: CommsProfile }> {
  const host = normalizeCommsHost(urlInput)
  const key = readKey.trim()
  if (!key)
    throw new Error('Paste a CommsHQ read key starting with chq_read_.')
  let summary: CommsSummary
  try {
    summary = parseSummary(await apiGet(host, '/api/v1/summary', key, fetcher))
  }
  catch (err) {
    if (err instanceof CommsKeyRejectedError)
      throw new Error('CommsHQ rejected that read key. Check that it starts with chq_read_.')
    throw err
  }
  return { profile: upsertProfile({ url: host, readKey: key, name, workspace: summary.workspace }) }
}

export async function startBrowserConnect(
  urlInput: string,
  appLabel = 'CommsHQ Native',
  fetcher: typeof fetch = globalThis.fetch,
): Promise<CommsConnectSession> {
  const host = normalizeCommsHost(urlInput)
  const { ok, status, body } = await request(`${host}/api/cli/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ app: appLabel }),
  }, fetcher)
  // Without the confirmation code nobody can approve the request.
  if (!ok || !body?.code || !body.confirmCode || !body.approveUrl)
    throw new Error(body?.error || `Connect request failed (HTTP ${status}).`)
  return {
    host,
    code: String(body.code),
    confirmCode: String(body.confirmCode),
    approveUrl: String(body.approveUrl),
    expiresAt: Date.now() + CONNECT_TTL_MS,
  }
}

export async function pollBrowserConnect(
  session: CommsConnectSession,
  fetcher: typeof fetch = globalThis.fetch,
): Promise<{ status: 'pending' | 'approved' | 'expired', profile?: CommsProfile }> {
  const unanswered = (): { status: 'pending' | 'expired' } => ({ status: Date.now() >= session.expiresAt ? 'expired' : 'pending' })
  const res = await request(`${session.host}/api/cli/connect/${encodeURIComponent(session.code)}`, {
    headers: { Accept: 'application/json' },
  }, fetcher).catch(() => null)
  // A dropped connection or a server error passes. An answer that is not "wait" does not.
  if (!res || res.status === 429 || res.status >= 500)
    return unanswered()
  if (!res.ok)
    return { status: 'expired' }
  const readKey = String(res.body?.readKey ?? '').trim()
  if (!readKey)
    return unanswered()
  // The key is handed out once, so it is saved whether or not its workspace can be named now.
  const summary = await apiGet(session.host, '/api/v1/summary', readKey, fetcher).then(parseSummary).catch(() => null)
  return { status: 'approved', profile: upsertProfile({ url: session.host, readKey, workspace: summary?.workspace }) }
}

/** Both reports, or an error: a figure that could not be read is never shown as zero. */
export async function fetchCommsDashboard(
  profile: CommsProfile,
  fetcher: typeof fetch = globalThis.fetch,
): Promise<{ summary: CommsSummary, usage: CommsUsageMeter[], fetchedAt: string }> {
  const [usage, summary] = await Promise.all([
    apiGet(profile.url, '/api/v1/usage', profile.readKey, fetcher),
    apiGet(profile.url, '/api/v1/summary', profile.readKey, fetcher),
  ])
  return {
    summary: parseSummary(summary),
    usage: parseUsageMeters(usage),
    fetchedAt: new Date().toLocaleTimeString(),
  }
}

export function formatCount(n: number): string {
  if (n >= 1_000_000)
    return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)
    return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}
