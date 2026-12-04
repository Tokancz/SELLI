import type { AdminEventDetail } from '#shared/types/admin'
import { findEventById } from '~~/server/repositories/events'
import { listAdminReservations } from '~~/server/repositories/reservations'

/** Akce pro editor, včetně rezervací a zájemců */
export default defineEventHandler((event): AdminEventDetail => {
  const found = findEventById(routeId(event))
  if (!found) notFound('Akce')
  return { event: found, reservations: listAdminReservations({ eventId: found.id }).reverse() }
})
