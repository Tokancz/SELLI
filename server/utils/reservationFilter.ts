import type { H3Event } from 'h3'
import { RESERVATION_KINDS, RESERVATION_STATUSES, type ReservationKind, type ReservationStatus } from '#shared/types/admin'
import type { ReservationFilter } from '~~/server/repositories/reservations'

/** Filtr rezervací z query (?stav=nova&druh=zajem&akce=12&q=novak) */
export function reservationFilterFromQuery(event: H3Event): ReservationFilter {
  const q = getQuery(event)
  const status = String(q.stav ?? '')
  const kind = String(q.druh ?? '')
  const eventId = Number(q.akce)
  return {
    status: status in RESERVATION_STATUSES ? (status as ReservationStatus) : undefined,
    kind: kind in RESERVATION_KINDS ? (kind as ReservationKind) : undefined,
    eventId: Number.isInteger(eventId) && eventId > 0 ? eventId : undefined,
    q: typeof q.q === 'string' && q.q.trim() ? q.q.trim().slice(0, 100) : undefined,
  }
}
