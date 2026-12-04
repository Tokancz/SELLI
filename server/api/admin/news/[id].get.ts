import { findAdminNews } from '~~/server/repositories/news'

export default defineEventHandler((event) => findAdminNews(routeId(event)) ?? notFound('Aktualita'))
