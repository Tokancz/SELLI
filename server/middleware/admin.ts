/**
 * Ochrana administrace na serveru: každé /api/admin/* vyžaduje přihlášeného správce.
 * Zapisující požadavky navíc musí přijít z vlastní domény (ochrana proti CSRF, k SameSite=Lax cookie).
 */
export default defineEventHandler(async (event) => {
  const path = event.path.split('?')[0] ?? ''
  if (!path.startsWith('/api/admin/') && path !== '/api/admin') return

  if (event.method !== 'GET' && event.method !== 'HEAD') {
    const origin = getRequestHeader(event, 'origin')
    if (origin && new URL(origin).host !== getRequestHost(event, { xForwardedHost: true })) {
      throw createError({ statusCode: 403, statusMessage: 'Požadavek z cizí domény' })
    }
  }

  await requireAdmin(event)
  // Data administrace (osobní údaje) se nesmí ukládat do sdílených cache
  setResponseHeader(event, 'cache-control', 'no-store')
})
