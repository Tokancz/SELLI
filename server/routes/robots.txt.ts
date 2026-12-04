/** robots.txt: administrace a potvrzení rezervací do vyhledávačů nepatří. */
export default defineEventHandler((h3event) => {
  const { siteUrl } = useRuntimeConfig().public
  setHeader(h3event, 'content-type', 'text/plain; charset=utf-8')
  return ['User-agent: *', 'Disallow: /admin', 'Disallow: /rezervace/', 'Disallow: /api/', '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n')
})
