import { duplicateEvent, findEventById } from '~~/server/repositories/events'

/** Duplikovat: kopie jako koncept bez termínu a bez rezervací */
export default defineEventHandler((event) => {
  const source = findEventById(routeId(event))
  if (!source) notFound('Akce')
  setResponseStatus(event, 201)
  return { id: duplicateEvent(source) }
})
