import type { H3Event } from 'h3'
import { validateNewsForm, type NewsForm } from '#shared/utils/adminForms'
import { hasErrors } from '#shared/utils/validation'

/** Načte a zvaliduje formulář aktuality (422 s chybami u polí) */
export async function readValidNewsForm(event: H3Event): Promise<NewsForm> {
  const body = ((await readBody<Partial<Record<keyof NewsForm, unknown>>>(event)) ?? {}) as Partial<
    Record<keyof NewsForm, unknown>
  >
  const form: NewsForm = {
    title: typeof body.title === 'string' ? body.title : '',
    body: typeof body.body === 'string' ? body.body : '',
    date: typeof body.date === 'string' ? body.date : '',
    published: body.published === true,
  }
  const errors = validateNewsForm(form)
  if (hasErrors(errors)) throw createError({ statusCode: 422, statusMessage: 'Formulář obsahuje chyby', data: { errors } })
  return form
}
