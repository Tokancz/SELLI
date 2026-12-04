import { listPublicEvents } from '~~/server/repositories/events'
import { listPublicNews } from '~~/server/repositories/news'

const STATIC = [
  '/',
  '/akce',
  '/individualni-kurz',
  '/ucetni-sluzby',
  '/poradenstvi',
  '/o-nas',
  '/aktuality',
  '/kontakt',
  '/ochrana-osobnich-udaju',
  '/obchodni-podminky',
  '/zasady-cookies',
]

export default defineEventHandler((h3event) => {
  const { siteUrl } = useRuntimeConfig().public
  const urls = [
    ...STATIC,
    ...listPublicEvents().map((e) => `/akce/${e.slug}`),
    ...listPublicNews().map((n) => `/aktuality/${n.slug}`),
  ]
  setHeader(h3event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc></url>`).join('\n')}
</urlset>
`
})
