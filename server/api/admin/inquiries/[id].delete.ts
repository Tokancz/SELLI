import { deleteInquiry } from '~~/server/repositories/inquiries'

export default defineEventHandler((event) => {
  if (!deleteInquiry(routeId(event))) notFound('Zpráva')
  return { ok: true }
})
