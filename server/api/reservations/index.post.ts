import { freeSeats } from '#shared/types/event'
import { hasErrors, validateReservation, type ReservationInput } from '#shared/utils/validation'
import { reservationConfirmationMail, reservationNotificationMail } from '~~/server/emails/reservation'
import { findEventById, publicAvailability } from '~~/server/repositories/events'
import { insertReservation, setReservationBilling } from '~~/server/repositories/reservations'

interface Body extends Partial<ReservationInput> {
  eventId?: number
}

/**
 * Odeslání rezervace (nebo „zájmu o další termín“ u obsazené akce).
 * Kapacitu ověřujeme znovu uvnitř transakce, takže dvě souběžné rezervace nepřeplní akci.
 */
export default defineEventHandler(async (h3event) => {
  assertRateLimit(h3event, 'reservation')
  const body = (await readBody<Body>(h3event)) ?? {}

  const input: ReservationInput = {
    name: String(body.name ?? ''),
    email: String(body.email ?? ''),
    phone: String(body.phone ?? ''),
    company: String(body.company ?? ''),
    ico: String(body.ico ?? ''),
    persons: Number(body.persons ?? 1),
    note: String(body.note ?? ''),
    terms: body.terms === true,
    newsletter: body.newsletter === true,
    website: String(body.website ?? ''),
  }

  // Robot vyplnil skryté pole: tváříme se, že je vše v pořádku, ale nic neukládáme.
  if (input.website) {
    return { token: null, kind: 'rezervace' as const }
  }

  const eventId = Number(body.eventId)
  const result = transaction(() => {
    const event = Number.isInteger(eventId) ? findEventById(eventId) : null
    const availability = event ? publicAvailability(event) : null
    if (!event || !availability) {
      throw createError({ statusCode: 404, statusMessage: 'Akce nenalezena' })
    }
    if (availability === 'past' || availability === 'cancelled') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Akce už neprobíhá',
        data: { message: 'Tato akce už proběhla nebo byla zrušena. Vyberte si prosím jiný termín.' },
      })
    }

    const kind = availability === 'full' ? ('zajem' as const) : ('rezervace' as const)
    const errors = validateReservation(input, kind, freeSeats(event))
    if (hasErrors(errors)) {
      throw createError({
        statusCode: 422,
        statusMessage: 'Formulář obsahuje chyby',
        data: { errors, free: freeSeats(event), kind },
      })
    }

    return { reservation: insertReservation(event.id, kind, input), event, kind }
  })

  const { reservation, event, kind } = result
  const config = useRuntimeConfig()
  const mailData = {
    kind,
    number: reservation.number,
    name: reservation.name ?? '',
    email: reservation.email ?? '',
    phone: reservation.phone ?? '',
    persons: reservation.persons,
    company: reservation.company,
    note: reservation.note,
    event,
  }

  // E-maily a ARES až po odpovědi uživateli – jejich chyba nesmí shodit rezervaci.
  h3event.waitUntil(
    (async () => {
      try {
        const confirmation = reservationConfirmationMail(mailData, config.public.siteUrl)
        await sendMail({ to: mailData.email, replyTo: SITE.email, ...confirmation })
        const notification = reservationNotificationMail(mailData, config.public.siteUrl)
        await sendMail({ to: config.mail.notify, replyTo: mailData.email, ...notification })
      } catch (error) {
        console.error('[rezervace] e-mail se nepodařilo odeslat:', error)
      }
      if (reservation.ico) {
        const billing = await fetchAresBilling(reservation.ico)
        if (billing) setReservationBilling(reservation.id, billing)
      }
    })(),
  )

  setResponseStatus(h3event, 201)
  return { token: reservation.public_token, kind }
})
