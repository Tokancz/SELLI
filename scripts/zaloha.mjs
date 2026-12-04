#!/usr/bin/env node
/**
 * Záloha databáze. Bezpečná i za běhu webu (VACUUM INTO vytvoří konzistentní kopii).
 *
 *   node scripts/zaloha.mjs              záloha do <složka databáze>/zalohy, smaže zálohy starší než 30 dní
 *   ZALOHY_DNI=60 node scripts/zaloha.mjs
 *
 * Na serveru (cron): docker compose exec -T web node scripts/zaloha.mjs
 * Obnova: zastavit web, nahradit data/selli.sqlite zálohou (a smazat selli.sqlite-wal/-shm), spustit web.
 */
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dbPath = resolve(process.env.NUXT_DB_PATH || '.data/selli.sqlite')
const dir = resolve(process.env.ZALOHY_SLOZKA || join(dirname(dbPath), 'zalohy'))
const keepDays = Number(process.env.ZALOHY_DNI || 30)

if (!existsSync(dbPath)) {
  console.error(`Chyba: databáze ${dbPath} neexistuje.`)
  process.exit(1)
}
mkdirSync(dir, { recursive: true })

const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
const target = join(dir, `selli-${stamp}.sqlite`)
if (existsSync(target)) unlinkSync(target)

const db = new DatabaseSync(dbPath)
db.exec('PRAGMA busy_timeout = 10000')
db.prepare('VACUUM INTO ?').run(target)
db.close()

// Ověření, že záloha jde otevřít a není poškozená
const check = new DatabaseSync(target, { readOnly: true })
const result = check.prepare('PRAGMA integrity_check').get()
const events = check.prepare('SELECT COUNT(*) AS n FROM events').get()
const reservations = check.prepare('SELECT COUNT(*) AS n FROM reservations').get()
check.close()
if (result?.integrity_check !== 'ok') {
  console.error(`Chyba: záloha ${target} neprošla kontrolou: ${JSON.stringify(result)}`)
  process.exit(1)
}

let removed = 0
const limit = Date.now() - keepDays * 24 * 3600 * 1000
for (const name of readdirSync(dir)) {
  if (!/^selli-[\d-]+\.sqlite$/.test(name)) continue
  const file = join(dir, name)
  if (statSync(file).mtimeMs < limit) {
    unlinkSync(file)
    removed++
  }
}

const sizeKb = Math.round(statSync(target).size / 1024)
console.log(
  `${new Date().toISOString()} záloha OK: ${target} (${sizeKb} kB, akcí ${events.n}, rezervací ${reservations.n}), smazáno starých: ${removed}`,
)
