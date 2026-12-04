import { listAdminReservations } from '~~/server/repositories/reservations'

/** Export CSV podle stejného filtru jako seznam rezervací */
export default defineEventHandler((event) => {
  const list = listAdminReservations(reservationFilterFromQuery(event))
  return sendCsv(event, `rezervace-${isoToPragueLocal(nowIso()).date}.csv`, reservationsCsv(list))
})
