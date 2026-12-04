#!/usr/bin/env node
/**
 * Správa účtů do administrace (spouští se na serveru v terminálu, na webu žádná registrace není).
 *
 *   node scripts/spravce.mjs pridat <e-mail> "<Jméno Příjmení>"   založí účet, nebo změní heslo existujícímu
 *   node scripts/spravce.mjs seznam                                vypíše účty
 *   node scripts/spravce.mjs smazat <e-mail>                       smaže účet
 *
 * Heslo se zadává skrytě (nebo přes proměnnou SPRAVCE_HESLO, např. v automatizaci).
 * Databáze: NUXT_DB_PATH, výchozí .data/selli.sqlite. Web musí aspoň jednou běžet, aby existovaly tabulky.
 */
import { randomBytes, scryptSync } from 'node:crypto'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const MIN_LENGTH = 12

function hash(password) {
  // Stejný formát jako server/utils/password.ts
  const N = 16384
  const r = 8
  const p = 1
  const salt = randomBytes(16)
  const key = scryptSync(password.normalize('NFKC'), salt, 64, { N, r, p })
  return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$')
}

function askHidden(question) {
  return new Promise((done, fail) => {
    const { stdin, stdout } = process
    if (!stdin.isTTY) return fail(new Error('Spusťte skript v terminálu, nebo heslo předejte v SPRAVCE_HESLO.'))
    stdout.write(question)
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    let value = ''
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode(false)
        stdin.pause()
        stdin.off('data', onData)
        stdout.write('\n')
        done(value)
      } else if (ch === '\u0003') {
        stdout.write('\n')
        process.exit(130)
      } else if (ch === '\u007f' || ch === '\b') {
        value = value.slice(0, -1)
      } else {
        value += ch
      }
    }
    stdin.on('data', onData)
  })
}

function fail(message) {
  console.error(`Chyba: ${message}`)
  process.exit(1)
}

const [command, email, name] = process.argv.slice(2)
const dbPath = resolve(process.env.NUXT_DB_PATH || '.data/selli.sqlite')
if (!existsSync(dbPath)) fail(`databáze ${dbPath} neexistuje. Spusťte nejdřív web, aby se vytvořila.`)

const db = new DatabaseSync(dbPath)
db.exec('PRAGMA busy_timeout = 5000')
const hasTable = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'admin_users'").get()
if (!hasTable) fail('v databázi chybí tabulka admin_users. Spusťte nejdřív web, aby proběhly migrace.')

switch (command) {
  case 'pridat': {
    const mail = String(email ?? '').trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) fail('zadejte platný e-mail: node scripts/spravce.mjs pridat jana@selli.cz "Jana Nováková"')
    const existing = db.prepare('SELECT id, name FROM admin_users WHERE email = ?').get(mail)
    const displayName = String(name ?? existing?.name ?? '').trim()
    if (!displayName) fail('zadejte i jméno v uvozovkách: node scripts/spravce.mjs pridat jana@selli.cz "Jana Nováková"')

    let password = process.env.SPRAVCE_HESLO
    if (!password) {
      password = await askHidden(`Nové heslo pro ${mail} (min. ${MIN_LENGTH} znaků): `)
      const again = await askHidden('Heslo znovu: ')
      if (password !== again) fail('hesla se neshodují.')
    }
    if (password.length < MIN_LENGTH) fail(`heslo musí mít aspoň ${MIN_LENGTH} znaků.`)

    if (existing) {
      db.prepare('UPDATE admin_users SET name = ?, password_hash = ? WHERE id = ?').run(displayName, hash(password), existing.id)
      console.log(`Heslo pro ${mail} změněno.`)
    } else {
      db.prepare('INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)').run(mail, displayName, hash(password))
      console.log(`Účet ${mail} (${displayName}) založen. Přihlášení: /admin/prihlaseni`)
    }
    break
  }
  case 'seznam': {
    const rows = db.prepare('SELECT email, name, created_at FROM admin_users ORDER BY id').all()
    if (!rows.length) console.log('Žádné účty. Založte první: node scripts/spravce.mjs pridat <e-mail> "<Jméno>"')
    for (const r of rows) console.log(`${r.email}\t${r.name}\tzaložen ${r.created_at.slice(0, 10)}`)
    break
  }
  case 'smazat': {
    const mail = String(email ?? '').trim().toLowerCase()
    const result = db.prepare('DELETE FROM admin_users WHERE email = ?').run(mail)
    console.log(result.changes ? `Účet ${mail} smazán.` : `Účet ${mail} neexistuje.`)
    break
  }
  default:
    console.log(`Použití:
  node scripts/spravce.mjs pridat <e-mail> "<Jméno Příjmení>"
  node scripts/spravce.mjs seznam
  node scripts/spravce.mjs smazat <e-mail>`)
}
