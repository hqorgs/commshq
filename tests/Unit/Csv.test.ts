import { describe, expect, it } from 'bun:test'
import { parseCsv, toCsv } from '../../app/Support/csv'

describe('CSV', () => {
  it('reads quoted fields, doubled quotes, line breaks and blank lines', () => {
    expect(parseCsv('\uFEFFEmail,Name\r\na@x.com,"Smith, ""Al"""\r\n\r\nb@x.com,"two\nlines"')).toEqual([
      ['Email', 'Name'], ['a@x.com', 'Smith, "Al"'], ['b@x.com', 'two\nlines'],
    ])
  })

  it('reads the separators spreadsheets use', () => {
    expect(parseCsv('Email;Name\na@x.com;Al, Jr')).toEqual([['Email', 'Name'], ['a@x.com', 'Al, Jr']])
    expect(parseCsv('Email\tName\na@x.com\tAl')).toEqual([['Email', 'Name'], ['a@x.com', 'Al']])
  })

  it('writes what it reads, and nothing a spreadsheet would run', () => {
    const rows = [['a "b"', 'c,d', 'e\nf', '+15550001111', null, 4]]
    expect(toCsv(rows)).toBe('"a ""b""","c,d","e\nf",+15550001111,,4\r\n')
    expect(toCsv([['=HYPERLINK("x")', '@cmd', '-1+1']])).toBe('"\'=HYPERLINK(""x"")",\'@cmd,\'-1+1\r\n')
  })
})
