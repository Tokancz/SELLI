import { listInquiries } from '~~/server/repositories/inquiries'

export default defineEventHandler((event) => {
  const stav = getQuery(event).stav
  return listInquiries(stav === 'nevyrizene' ? false : stav === 'vyrizene' ? true : undefined)
})
