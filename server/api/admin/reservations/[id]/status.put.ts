import { RESERVATION_STATUSES, type ReservationStatus } from '#shared/types/admin'
import { findEventById } from '~~/server/repositories/events'
import { findAdminReservation, setReservationStatus } from '~~/server/repositories/reservations'

/**
 * Změna stavu rezervace (Nová / Potvrzená / Zrušená).
 * Obnovení zrušené rezervace zkontroluje, že na akci jsou ještě volná místa.
 */
export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const body = (await readBody<{ status?: unknown }>(event)) ?? {}
  const status = String(body.status ?? '')
  if (!(status in RESERVATION_STATUSES)) {
    throw createError({ statusCode: 422, statusMessage: 'Neplatný stav', data: { message: 'Vyberte stav rezervace.' } })
  }
  return transaction(() => {
    const current = findAdminReservation(id)
    if (!current) notFound('Rezervace')
    if (current.status === 'zrusena' && status !== 'zrusena' && current.kind === 'rezervace') {
      const ev = findEventById(current.eventId)
      const free = ev ? ev.capacity - ev.taken : 0
      if (current.persons > free) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Nedostatek míst',
          data: {
            message: `Rezervaci nejde obnovit: potřebuje ${formatPersons(current.persons)}, volných míst je ${Math.max(free, 0)}. Nejdřív navyšte kapacitu akce.`,
          },
        })
      }
    }
    setReservationStatus(id, status as ReservationStatus)
    return findAdminReservation(id)!
  })
})
