import { setInquiryHandled } from '~~/server/repositories/inquiries'

export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const body = (await readBody<{ handled?: unknown }>(event)) ?? {}
  if (!setInquiryHandled(id, body.handled === true)) notFound('Zpráva')
  return { ok: true }
})
