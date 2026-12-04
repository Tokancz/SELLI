import type { H3Event } from 'h3'

interface AdminUserRow {
  id: number
  name: string
  email: string
}

/**
 * Ověří, že požadavek posílá přihlášený správce, který pořád existuje v databázi.
 * (Smazaný účet tak ztratí přístup okamžitě, i když má ještě platnou session cookie.)
 */
export async function requireAdmin(event: H3Event): Promise<AdminUserRow> {
  const session = await getUserSession(event)
  const id = session.user?.id
  const user = id ? get<AdminUserRow>('SELECT id, name, email FROM admin_users WHERE id = ?', id) : undefined
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Nejste přihlášeni', data: { message: 'Přihlaste se prosím znovu.' } })
  }
  return user
}

/** Id z URL (/api/admin/events/12) jako kladné celé číslo, jinak 404 */
export function routeId(event: H3Event): number {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 404, statusMessage: 'Nenalezeno' })
  return id
}

export function notFound(what = 'Záznam'): never {
  throw createError({ statusCode: 404, statusMessage: `${what} nenalezen`, data: { message: `${what} neexistuje nebo byl smazán.` } })
}
