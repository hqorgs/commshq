/** The timezone a contact's properties name, when it is a real one. */
export function namedTimezone(properties: unknown): string | undefined {
  let doc: unknown = properties
  if (typeof properties === 'string') {
    try {
      doc = JSON.parse(properties)
    }
    catch {
      return undefined
    }
  }
  const zone = doc && typeof doc === 'object' ? (doc as { timezone?: unknown }).timezone : undefined
  if (typeof zone !== 'string' || !zone.trim())
    return undefined
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone.trim() })
    return zone.trim()
  }
  catch {
    return undefined
  }
}

/** The contact's own timezone when its properties name a real one, else UTC. */
export function contactTimezone(properties: unknown): string {
  return namedTimezone(properties) ?? 'UTC'
}
