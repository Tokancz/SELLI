export interface NewsItem {
  id: number
  slug: string
  title: string
  /** prostý text; odstavce oddělené prázdným řádkem */
  body: string
  publishedAt: string | null
  published: boolean
}

/** Rozdělí text aktuality na odstavce (bez HTML – žádné riziko XSS). */
export function newsParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
