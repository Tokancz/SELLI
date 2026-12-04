import { findAdminNews, updateNews } from '~~/server/repositories/news'

export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const form = await readValidNewsForm(event)
  const current = findAdminNews(id)
  if (!current) notFound('Aktualita')
  updateNews(id, form, current.published && current.publishedAt !== null && current.publishedAt <= nowIso())
  return findAdminNews(id)!
})
