import type { NewsItem } from '#shared/types/news'

interface NewsRow {
  id: number
  slug: string
  title: string
  body: string
  published_at: string | null
  published: number
}

function toNews(row: NewsRow): NewsItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    body: row.body,
    publishedAt: row.published_at,
    published: row.published === 1,
  }
}

/** Zveřejněné aktuality, nejnovější první. Aktualita s budoucím datem se ukáže až v ten den. */
export function listPublicNews(now = nowIso()): NewsItem[] {
  return all<NewsRow>(
    `SELECT * FROM news WHERE published = 1 AND published_at IS NOT NULL AND published_at <= ?
     ORDER BY published_at DESC, id DESC`,
    now,
  ).map(toNews)
}

export function findPublicNews(slug: string, now = nowIso()): NewsItem | null {
  const row = get<NewsRow>(
    `SELECT * FROM news WHERE slug = ? AND published = 1 AND published_at IS NOT NULL AND published_at <= ?`,
    slug,
    now,
  )
  return row ? toNews(row) : null
}
