import { createNews } from '~~/server/repositories/news'

export default defineEventHandler(async (event) => {
  const id = createNews(await readValidNewsForm(event))
  setResponseStatus(event, 201)
  return { id }
})
