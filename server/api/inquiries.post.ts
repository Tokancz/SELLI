import { hasErrors, normalizePhone, validateInquiry, type InquiryInput, type InquiryKind } from '#shared/utils/validation'
import { inquiryNotificationMail } from '~~/server/emails/inquiry'

const KINDS: InquiryKind[] = ['kontakt', 'individualni-kurz', 'ucetni-sluzby', 'poradenstvi']

/** Kontaktní formulář a poptávky. Uloží zprávu a pošle upozornění na firemní e-mail. */
export default defineEventHandler(async (h3event) => {
  assertRateLimit(h3event, 'inquiry')
  const body = ((await readBody<Partial<InquiryInput>>(h3event)) ?? {}) as Partial<InquiryInput>

  const kind = KINDS.includes(body.kind as InquiryKind) ? (body.kind as InquiryKind) : 'kontakt'
  const input: InquiryInput = {
    kind,
    name: String(body.name ?? ''),
    email: String(body.email ?? ''),
    phone: String(body.phone ?? ''),
    company: String(body.company ?? ''),
    message: String(body.message ?? ''),
    place: kind === 'individualni-kurz' ? String(body.place ?? '') : '',
    term: kind === 'individualni-kurz' ? String(body.term ?? '') : '',
    topics: kind === 'individualni-kurz' && Array.isArray(body.topics) ? body.topics.map(String) : [],
    website: String(body.website ?? ''),
  }

  if (input.website) return { ok: true } // robot

  const errors = validateInquiry(input)
  if (hasErrors(errors)) {
    throw createError({ statusCode: 422, statusMessage: 'Formulář obsahuje chyby', data: { errors } })
  }

  const details =
    kind === 'individualni-kurz' ? JSON.stringify({ place: input.place, term: input.term, topics: input.topics }) : null
  run(
    `INSERT INTO contact_messages (name, email, phone, company, message, topic, details) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    input.name.trim(),
    input.email.trim().toLowerCase(),
    input.phone ? normalizePhone(input.phone) : null,
    input.company.trim() || null,
    input.message.trim(),
    kind,
    details,
  )

  const config = useRuntimeConfig()
  h3event.waitUntil(
    sendMail({
      to: config.mail.notify,
      replyTo: input.email.trim(),
      ...inquiryNotificationMail(input, config.public.siteUrl),
    }).catch((error) => console.error('[poptávka] e-mail se nepodařilo odeslat:', error)),
  )

  setResponseStatus(h3event, 201)
  return { ok: true }
})
