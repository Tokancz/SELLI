import { seedSampleData } from '../database/seed'

/**
 * Při startu serveru otevře databázi a provede migrace.
 * Ve vývoji navíc nahraje ukázková data, pokud je databáze prázdná.
 */
export default defineNitroPlugin(() => {
  useDb()
  if (import.meta.dev) {
    const count = get<{ n: number }>('SELECT COUNT(*) AS n FROM events')?.n ?? 0
    if (count === 0) {
      seedSampleData()
      console.info('[db] nahrána ukázková data pro vývoj')
    }
  }
})
