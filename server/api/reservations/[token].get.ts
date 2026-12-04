import type { CourseEvent } from '#shared/types/event'
import { findEventById } from '~~/server/repositories/events'
import { findReservationByToken } from '~~/server/repositories/reservations'

export interface ReservationSummary {
  kind: 'rezervace' | 'zajem'
  number: string
  name: string
  email: string
  persons: number
  event: CourseEvent
}

/** Shrnutí pro stránku „Rezervace přijata“. Token je náhodný; shrnutí je dostupné 14 dní. */
export default defineEventHandler((h3event): ReservationSummary => {
  const token = getRouterParam(h3event, 'token') ?? ''
  const reservation = /^[0-9a-f-]{36}$/.test(token) ? findReservationByToken(token) : null
  const fresh = reservation && Date.now() - new Date(reservation.created_at).getTime() < 14 * 24 * 3600 * 1000
  const event = reservation && fresh && !reservation.personal_data_deleted_at ? findEventById(reservation.event_id) : null
  if (!reservation || !event) {
    throw createError({ statusCode: 404, statusMessage: 'Rezervace nenalezena' })
  }
  return {
    kind: reservation.kind,
    number: reservation.number,
    name: reservation.name ?? '',
    email: reservation.email ?? '',
    persons: reservation.persons,
    event,
  }
})
