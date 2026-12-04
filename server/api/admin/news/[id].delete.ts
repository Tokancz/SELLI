import { deleteNews, findAdminNews } from '~~/server/repositories/news'

export default defineEventHandler((event) => {
  const id = routeId(event)
  if (!findAdminNews(id)) notFound('Aktualita')
  deleteNews(id)
  return { ok: true }
})
