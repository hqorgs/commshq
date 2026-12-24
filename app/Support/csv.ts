/** Reading and writing CSV, as spreadsheets and other email tools save it. */

/** Which of the usual separators the heading row uses. Excel writes `;` where the comma is a decimal point. */
function separatorOf(text: string): string {
  const heading = text.slice(0, text.search(/[\r\n]|$/))
  const counts = [',', ';', '\t'].map(separator => ({ separator, count: heading.split(separator).length }))
  return counts.toSorted((a, b) => b.count - a.count)[0]!.separator
}

/** Every row as its fields. Quoted fields may hold separators, doubled quotes and line breaks. Blank lines are left out. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '')
  const separator = separatorOf(text)
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const endField = (): void => {
    row.push(field)
    field = ''
  }
  const endRow = (): void => {
    endField()
    if (row.some(value => value.trim()))
      rows.push(row)
    row = []
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char !== '"')
        field += char
      else if (text[i + 1] === '"')
        field += text[++i]
      else
        quoted = false
    }
    else if (char === '"' && !field.trim()) {
      field = ''
      quoted = true
    }
    else if (char === separator) {
      endField()
    }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n')
        i++
      endRow()
    }
    else {
      field += char
    }
  }
  if (field || row.length > 0)
    endRow()
  return rows
}

/**
 * One field, written so a spreadsheet shows it and never runs it. A name typed
 * into a public form can begin with `=`, which Excel would open as a formula.
 * A phone number keeps its plus.
 */
function csvField(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text) && !/^\+?\d+$/.test(text))
    text = `'${text}`
  return /[",;\t\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(rows: unknown[][]): string {
  return rows.map(row => `${row.map(csvField).join(',')}\r\n`).join('')
}
