import { findPublicNews } from '~~/server/repositories/news'

export default defineEventHandler((h3event) => {
  const news = findPublicNews(getRouterParam(h3event, 'slug') ?? '')
  if (!news) throw createError({ statusCode: 404, statusMessage: 'Aktualita nenalezena' })
  return news
})
