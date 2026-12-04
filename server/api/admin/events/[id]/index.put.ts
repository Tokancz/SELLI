import { formToEventData, validateEventForm } from '#shared/utils/adminForms'
import { hasErrors } from '#shared/utils/validation'
import { findEventById, publicAvailability, updateEvent } from '~~/server/repositories/events'

/** Uložení změn akce. Vrací, zda se akce právě zveřejnila (toast „Akce zveřejněna“). */
export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const form = await readEventForm(event)
  return transaction(() => {
    const current = findEventById(id)
    if (!current) notFound('Akce')
    const errors = validateEventForm(form, current.taken)
    if (hasErrors(errors)) throw createError({ statusCode: 422, statusMessage: 'Formulář obsahuje chyby', data: { errors } })

    const wasPublic = publicAvailability(current) !== null
    updateEvent(id, formToEventData(form), wasPublic)
    const updated = findEventById(id)!
    return { event: updated, justPublished: !wasPublic && publicAvailability(updated) !== null }
  })
})
