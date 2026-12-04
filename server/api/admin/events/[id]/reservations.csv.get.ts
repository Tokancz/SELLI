import { findEventById } from '~~/server/repositories/events'
import { listAdminReservations } from '~~/server/repositories/reservations'

/** Export CSV rezervací jedné akce (jen pro přihlášené, viz server/middleware/admin.ts) */
export default defineEventHandler((event) => {
  const found = findEventById(routeId(event))
  if (!found) notFound('Akce')
  const list = listAdminReservations({ eventId: found.id }).reverse()
  const date = found.start ? isoToPragueLocal(found.start).date : 'bez-terminu'
  return sendCsv(event, `rezervace-${date}-${found.slug}.csv`, reservationsCsv(list))
})
