import { deleteEvent, findEventById } from '~~/server/repositories/events'

/** Smaže akci i s rezervacemi (potvrzuje se v modálním okně) */
export default defineEventHandler((event) => {
  const id = routeId(event)
  if (!findEventById(id)) notFound('Akce')
  deleteEvent(id)
  return { ok: true }
})
