import { RESERVATION_STATUSES, type ReservationStatus, type ReservationStatusResult } from '#shared/types/admin'
import { SITE } from '#shared/utils/site'
import { reservationApprovedMail } from '~~/server/emails/reservation'
import { findEventById } from '~~/server/repositories/events'
import { findAdminReservation, markConfirmationSent, setReservationStatus } from '~~/server/repositories/reservations'

/**
 * Změna stavu rezervace (Nová / Potvrzená / Zrušená).
 * - Obnovení zrušené rezervace zkontroluje, že na akci jsou ještě volná místa.
 * - Při prvním potvrzení dostane zákazník e-mail „Rezervace potvrzena“ (jen jednou, i při opakovaném přepnutí).
 */
export default defineEventHandler(async (event): Promise<ReservationStatusResult> => {
  const id = routeId(event)
  const body = (await readBody<{ status?: unknown }>(event)) ?? {}
  const status = String(body.status ?? '')
  if (!(status in RESERVATION_STATUSES)) {
    throw createError({ statusCode: 422, statusMessage: 'Neplatný stav', data: { message: 'Vyberte stav rezervace.' } })
  }

  const updated = transaction(() => {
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

  const shouldMail =
    updated.status === 'potvrzena' && updated.kind === 'rezervace' && updated.email && !updated.confirmationSentAt
  if (!shouldMail) return { reservation: updated, mail: 'skipped' }

  const ev = findEventById(updated.eventId)
  if (!ev) return { reservation: updated, mail: 'skipped' }
  try {
    const config = useRuntimeConfig()
    const mail = reservationApprovedMail({ number: updated.number, persons: updated.persons, event: ev }, config.public.siteUrl)
    await sendMail({ to: updated.email!, replyTo: SITE.email, ...mail })
    markConfirmationSent(id)
    return { reservation: findAdminReservation(id)!, mail: 'sent' }
  } catch (error) {
    console.error(`[rezervace ${updated.number}] potvrzovací e-mail se nepodařilo odeslat:`, error)
    return { reservation: updated, mail: 'failed' }
  }
})
