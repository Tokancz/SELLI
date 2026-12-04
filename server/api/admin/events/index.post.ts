import { formToEventData, validateEventForm } from '#shared/utils/adminForms'
import { hasErrors } from '#shared/utils/validation'
import { createEvent } from '~~/server/repositories/events'

/** Nová akce */
export default defineEventHandler(async (event) => {
  const form = await readEventForm(event)
  const errors = validateEventForm(form)
  if (hasErrors(errors)) throw createError({ statusCode: 422, statusMessage: 'Formulář obsahuje chyby', data: { errors } })
  const id = createEvent(formToEventData(form))
  setResponseStatus(event, 201)
  return { id }
})
