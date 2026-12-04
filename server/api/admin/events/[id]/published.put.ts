import { findEventById, setEventPublished } from '~~/server/repositories/events'

/** Rychlé „Skrýt z webu“ / „Zobrazit na webu“ z tabulky akcí */
export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const body = (await readBody<{ published?: unknown }>(event)) ?? {}
  const current = findEventById(id)
  if (!current) notFound('Akce')
  if (body.published === true && !current.start) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Akce nemá termín',
      data: { message: 'Akci bez data nejde zobrazit na webu. Doplňte termín v editoru.' },
    })
  }
  setEventPublished(id, body.published === true)
  return findEventById(id)
})
