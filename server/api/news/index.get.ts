import { listPublicNews } from '~~/server/repositories/news'

export default defineEventHandler(() => listPublicNews())
