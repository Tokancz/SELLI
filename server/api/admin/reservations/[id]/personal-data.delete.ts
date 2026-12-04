import { anonymizeReservation, findAdminReservation } from '~~/server/repositories/reservations'

/** „Smazat osobní údaje“ (GDPR) – počet obsazených míst zůstane */
export default defineEventHandler((event) => {
  const id = routeId(event)
  if (!findAdminReservation(id)) notFound('Rezervace')
  anonymizeReservation(id)
  return findAdminReservation(id)!
})
