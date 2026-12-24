/**
 * Read keys, kept in the platform's Keychain (`craft.secureStorage`).
 *
 * The Keychain is written asynchronously and read synchronously, so a key on
 * its way there is answered from memory until it reads back. On a host with no
 * Keychain a key lasts for the session: it is never written in plain text.
 */
interface SecureStorage {
  getSync: (key: string) => string | null
  set: (key: string, value: string) => Promise<unknown>
  remove: (key: string) => Promise<unknown>
}

const PREFIX = 'commshq.readKey.'
const inTransit = new Map<string, string>()
/** Removed here, so a write that finishes afterwards is undone. */
const forgotten = new Set<string>()

function keychain(): SecureStorage | null {
  const store = (globalThis as Record<string, any>).craft?.secureStorage
  return typeof store?.getSync === 'function' && typeof store?.set === 'function' && typeof store?.remove === 'function' ? store : null
}

function readKeychain(id: string): string {
  try {
    return String(keychain()?.getSync(`${PREFIX}${id}`) ?? '')
  }
  catch {
    return ''
  }
}

export function readKeyOf(id: string): string {
  return inTransit.get(id) ?? readKeychain(id)
}

/** Whether the Keychain itself holds a key for this workspace. */
export function readKeyStored(id: string): boolean {
  return readKeychain(id) !== ''
}

/** Keep a key. `stored` runs once the Keychain has it, and never if it does not. */
export function keepReadKey(id: string, readKey: string, stored?: () => void): void {
  forgotten.delete(id)
  if (readKeychain(id) === readKey) {
    inTransit.delete(id)
    stored?.()
    return
  }
  inTransit.set(id, readKey)
  const store = keychain()
  if (!store)
    return
  void Promise.resolve(store.set(`${PREFIX}${id}`, readKey)).catch(() => {}).then(() => {
    if (forgotten.has(id)) {
      forgetReadKey(id)
      return
    }
    if (readKeychain(id) !== readKey)
      return
    if (inTransit.get(id) === readKey)
      inTransit.delete(id)
    stored?.()
  })
}

export function forgetReadKey(id: string): void {
  inTransit.delete(id)
  forgotten.add(id)
  void Promise.resolve(keychain()?.remove(`${PREFIX}${id}`)).catch(() => {})
}
