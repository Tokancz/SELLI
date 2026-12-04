/** Kontrola pro Docker (HEALTHCHECK) a monitoring: web běží a databáze odpovídá. */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  get('SELECT 1')
  return { ok: true }
})
