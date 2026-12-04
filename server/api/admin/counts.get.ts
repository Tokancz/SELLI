import { countOpenInquiries } from '~~/server/repositories/inquiries'

/** Počty pro odznaky v bočním menu */
export default defineEventHandler(() => ({
  newReservations: get<{ n: number }>(`SELECT COUNT(*) AS n FROM reservations WHERE status = 'nova' AND kind = 'rezervace'`)?.n ?? 0,
  openInquiries: countOpenInquiries(),
}))
