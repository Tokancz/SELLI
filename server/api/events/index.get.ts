import { listPublicEvents } from '~~/server/repositories/events'

/** Veřejný seznam vypsaných termínů (nejbližší první). */
export default defineEventHandler(() => {
  return listPublicEvents()
})
