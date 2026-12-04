import { listAdminReservations } from '~~/server/repositories/reservations'

export default defineEventHandler((event) => listAdminReservations(reservationFilterFromQuery(event)))
