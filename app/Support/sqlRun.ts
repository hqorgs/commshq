import process from 'node:process'
import { config } from '@stacksjs/config'
import { db } from '@stacksjs/database'
import { transaction } from '@stacksjs/orm'

/**
 * One statement, run on this app's database, answering its rows.
 *
 * The statements that use it are written once, with `?` for each value, and
 * run on Postgres in production and on SQLite in the tests that hand the same
 * code a database of their own. Postgres numbers its placeholders, so they are
 * rewritten here and nowhere else.
 */
export type SqlRun = (sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>

export const IS_POSTGRES: boolean = (process.env.DB_CONNECTION ?? String((config as any).database?.default ?? 'sqlite')) === 'postgres'

/**
 * The placeholder of a JSON value. On Postgres a string bound to a `jsonb`
 * column is stored as a JSON *string*, a document inside quotes that no query
 * can look into; binding it as text and casting stores the document.
 */
export const JSON_PARAM: string = IS_POSTGRES ? 'CAST(CAST(? AS TEXT) AS jsonb)' : '?'

function numbered(sql: string): string {
  let i = 0
  return IS_POSTGRES ? sql.replace(/\?/g, () => `$${++i}`) : sql
}

export const sqlRun: SqlRun = (sql, params = []) =>
  db.unsafe(numbered(sql), params) as unknown as Promise<Record<string, unknown>[]>

/** Several statements that all happen or none do. Everything inside has to go through the `run` it is handed. */
export function sqlTransaction<T>(work: (run: SqlRun) => Promise<T>): Promise<T> {
  return transaction(trx => work((sql, params = []) => (trx as unknown as typeof db).unsafe(numbered(sql), params) as unknown as Promise<Record<string, unknown>[]>))
}
