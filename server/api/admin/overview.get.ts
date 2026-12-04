import type { AdminOverview } from '#shared/types/admin'
import { listAdminEvents } from '~~/server/repositories/events'
import { listAdminReservations } from '~~/server/repositories/reservations'

/** Přehled: nejbližší akce, nové rezervace a obsazenost vypsaných akcí */
export default defineEventHandler((): AdminOverview => {
  const upcoming = listAdminEvents('nadchazejici')
  const listed = upcoming.filter((e) => e.published && e.status === 'zverejneno' && e.start)
  const fresh = listAdminReservations({ status: 'nova', kind: 'rezervace' })
  return {
    nextEvent: listed[0] ?? null,
    newReservationsCount: fresh.length,
    occupancy: {
      taken: listed.reduce((sum, e) => sum + Math.min(e.taken, e.capacity), 0),
      capacity: listed.reduce((sum, e) => sum + e.capacity, 0),
    },
    upcoming: upcoming.slice(0, 8),
    newReservations: fresh.slice(0, 8),
  }
})
