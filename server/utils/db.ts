import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { MIGRATIONS } from '../database/migrations'

/**
 * Jediný přístupový bod k databázi (SQLite přes vestavěný node:sqlite).
 * Pokud by se jednou přecházelo na jinou databázi, mění se tato vrstva a repozitáře v server/repositories.
 */
let db: DatabaseSync | null = null

export type Row = Record<string, string | number | bigint | null | Uint8Array>
export type Param = string | number | bigint | null

export function useDb(): DatabaseSync {
  if (db) return db
  const path = resolve(useRuntimeConfig().dbPath || '.data/selli.sqlite')
  mkdirSync(dirname(path), { recursive: true })
  db = new DatabaseSync(path)
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;')
  migrate(db)
  return db
}

function migrate(database: DatabaseSync) {
  database.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')))`)
  const applied = new Set(
    (database.prepare('SELECT id FROM schema_migrations').all() as Array<{ id: number }>).map((r) => r.id),
  )
  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) continue
    transaction(() => {
      database.exec(m.sql)
      database.prepare('INSERT INTO schema_migrations (id, name) VALUES (?, ?)').run(m.id, m.name)
    }, database)
    console.info(`[db] migrace ${m.id} (${m.name}) provedena`)
  }
}

/**
 * Spustí funkci v transakci (BEGIN IMMEDIATE = zámek pro zápis hned na začátku,
 * takže kontrola kapacity a zápis rezervace nemohou běžet souběžně).
 */
export function transaction<T>(fn: () => T, database: DatabaseSync = useDb()): T {
  database.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    database.exec('COMMIT')
    return result
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}

export function all<T = Row>(sql: string, ...params: Param[]): T[] {
  return useDb().prepare(sql).all(...params) as T[]
}

export function get<T = Row>(sql: string, ...params: Param[]): T | undefined {
  return useDb().prepare(sql).get(...params) as T | undefined
}

export function run(sql: string, ...params: Param[]) {
  return useDb().prepare(sql).run(...params)
}

export function nowIso(): string {
  return new Date().toISOString()
}
