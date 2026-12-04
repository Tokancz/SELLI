import { seedSampleData } from '../database/seed'

/** Vývojový účet do administrace. Vzniká jen ve vývoji (import.meta.dev), nikdy v produkci. */
const DEV_ADMIN = { email: 'spravce@selli.test', name: 'Ernest Illés', password: 'selli-vyvoj-heslo' }

/**
 * Při startu serveru otevře databázi a provede migrace.
 * Ve vývoji navíc nahraje ukázková data, pokud je databáze prázdná, a založí vývojový účet správce.
 */
export default defineNitroPlugin(async () => {
  useDb()
  if (import.meta.dev) {
    const count = get<{ n: number }>('SELECT COUNT(*) AS n FROM events')?.n ?? 0
    if (count === 0) {
      seedSampleData()
      console.info('[db] nahrána ukázková data pro vývoj')
    }
    const admins = get<{ n: number }>('SELECT COUNT(*) AS n FROM admin_users')?.n ?? 0
    if (admins === 0) {
      run(
        'INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)',
        DEV_ADMIN.email,
        DEV_ADMIN.name,
        await hashAdminPassword(DEV_ADMIN.password),
      )
      console.info(`[db] vývojový účet do administrace: ${DEV_ADMIN.email} / ${DEV_ADMIN.password}`)
    }
  }
})
