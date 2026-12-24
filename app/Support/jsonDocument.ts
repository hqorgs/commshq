/** A JSON column, whichever way the database hands it back. */
export function jsonDocument(value: unknown): Record<string, any> {
  let doc: unknown = value
  // Twice at most: a document written as a string into `jsonb` comes back as one.
  for (let i = 0; i < 2 && typeof doc === 'string'; i++) {
    try {
      doc = JSON.parse(doc)
    }
    catch {
      return {}
    }
  }
  return doc && typeof doc === 'object' ? doc as Record<string, any> : {}
}
