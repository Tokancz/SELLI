import { listAdminEvents, type AdminEventScope } from '~~/server/repositories/events'

const SCOPES: AdminEventScope[] = ['nadchazejici', 'probehle', 'vse']

export default defineEventHandler((event) => {
  const scope = String(getQuery(event).rozsah ?? 'nadchazejici') as AdminEventScope
  return listAdminEvents(SCOPES.includes(scope) ? scope : 'nadchazejici')
})
