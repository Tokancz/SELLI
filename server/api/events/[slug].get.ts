import { findEventBySlug, publicAvailability } from '~~/server/repositories/events'
import type { PublicEventDetail } from '#shared/types/event'

/**
 * Detail akce pro veřejný web. Koncept nebo akce skrytá z webu → 404.
 * Proběhlá / zrušená akce se vrátí se stavem, stránka pak ukáže „Tato akce už proběhla“.
 */
export default defineEventHandler((h3event): PublicEventDetail => {
  const slug = getRouterParam(h3event, 'slug') ?? ''
  const event = findEventBySlug(slug)
  const availability = event ? publicAvailability(event) : null
  if (!event || !availability) {
    throw createError({ statusCode: 404, statusMessage: 'Akce nenalezena' })
  }
  return { event, availability }
})
