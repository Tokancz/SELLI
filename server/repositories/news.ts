import type { AdminNewsItem } from '#shared/types/admin'
import type { NewsItem } from '#shared/types/news'
import type { NewsForm } from '#shared/utils/adminForms'
import { pragueLocalToIso, slugify } from '#shared/utils/format'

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

/* ---------- Administrace ---------- */

type AdminNewsRow = NewsRow & { updated_at: string }

function toAdminNews(row: AdminNewsRow): AdminNewsItem {
  return { ...toNews(row), updatedAt: row.updated_at }
}

export function listAdminNews(): AdminNewsItem[] {
  return all<AdminNewsRow>(`SELECT * FROM news ORDER BY (published_at IS NULL) DESC, published_at DESC, id DESC`).map(toAdminNews)
}

export function findAdminNews(id: number): AdminNewsItem | null {
  const row = get<AdminNewsRow>('SELECT * FROM news WHERE id = ?', id)
  return row ? toAdminNews(row) : null
}

function uniqueNewsSlug(title: string, exceptId?: number): string {
  const base = slugify(title) || 'aktualita'
  let slug = base
  for (let i = 2; get('SELECT 1 FROM news WHERE slug = ? AND id IS NOT ?', slug, exceptId ?? null); i++) slug = `${base}-${i}`
  return slug
}

/** Datum z formuláře (YYYY-MM-DD) → začátek dne v Praze */
function publishedAtFromForm(f: NewsForm): string {
  return pragueLocalToIso(f.date, '00:00')
}

export function createNews(f: NewsForm): number {
  const now = nowIso()
  const result = run(
    `INSERT INTO news (slug, title, body, published_at, published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    uniqueNewsSlug(f.title),
    f.title.trim(),
    f.body.trim(),
    publishedAtFromForm(f),
    f.published ? 1 : 0,
    now,
    now,
  )
  return Number(result.lastInsertRowid)
}

/** Slug se mění jen u aktuality, která ještě nebyla zveřejněná */
export function updateNews(id: number, f: NewsForm, wasPublished: boolean) {
  run(
    `UPDATE news SET title = ?, body = ?, published_at = ?, published = ?, updated_at = ?${wasPublished ? '' : ', slug = ?'} WHERE id = ?`,
    f.title.trim(),
    f.body.trim(),
    publishedAtFromForm(f),
    f.published ? 1 : 0,
    nowIso(),
    ...(wasPublished ? [] : [uniqueNewsSlug(f.title, id)]),
    id,
  )
}

export function deleteNews(id: number) {
  run('DELETE FROM news WHERE id = ?', id)
}
