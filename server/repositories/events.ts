import type { CourseEvent, EventStatus, EventType, PublicAvailability } from '#shared/types/event'
import type { EventData } from '#shared/utils/adminForms'
import { slugify } from '#shared/utils/format'
import type { Param } from '../utils/db'

interface EventRow {
  id: number
  slug: string
  title: string
  type: EventType
  start_at: string | null
  end_at: string | null
  place: string | null
  lecturer: string
  price_czk: number | null
  capacity: number
  taken: number
  perex: string
  program: string
  audience: string
  status: EventStatus
  published: number
}

/** Obsazená místa = součet osob z nezrušených rezervací (ne „zájem o další termín“). */
const SELECT = /* sql */ `
  SELECT e.*,
    COALESCE((SELECT SUM(r.persons) FROM reservations r
              WHERE r.event_id = e.id AND r.kind = 'rezervace' AND r.status <> 'zrusena'), 0) AS taken
  FROM events e`

function toEvent(row: EventRow): CourseEvent {
  let program: string[] = []
  try {
    program = JSON.parse(row.program) as string[]
  } catch {
    program = []
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: row.type,
    start: row.start_at,
    end: row.end_at,
    place: row.place,
    lecturer: row.lecturer,
    priceCzk: row.price_czk,
    capacity: row.capacity,
    taken: Number(row.taken),
    perex: row.perex,
    program,
    audience: row.audience,
    status: row.status,
    published: row.published === 1,
  }
}

/** Akce, které vidí návštěvník: zveřejněné, zobrazené na webu a ještě neskončené. */
export function listPublicEvents(now = nowIso()): CourseEvent[] {
  return all<EventRow>(
    `${SELECT}
     WHERE e.published = 1 AND e.status = 'zverejneno'
       AND e.start_at IS NOT NULL AND COALESCE(e.end_at, e.start_at) > ?
     ORDER BY e.start_at ASC, e.id ASC`,
    now,
  ).map(toEvent)
}

export function findEventBySlug(slug: string): CourseEvent | null {
  const row = get<EventRow>(`${SELECT} WHERE e.slug = ?`, slug)
  return row ? toEvent(row) : null
}

export function findEventById(id: number): CourseEvent | null {
  const row = get<EventRow>(`${SELECT} WHERE e.id = ?`, id)
  return row ? toEvent(row) : null
}

/**
 * Je akce na veřejném webu? Vrací null, pokud ji návštěvník vůbec nemá vidět (koncept, skrytá),
 * jinak její stav: otevřená, obsazená, proběhlá nebo zrušená.
 */
export function publicAvailability(event: CourseEvent, now = nowIso()): PublicAvailability | null {
  if (!event.published || event.status === 'koncept') return null
  if (event.status === 'zruseno') return 'cancelled'
  const endsAt = event.end ?? event.start
  if (event.status === 'probehlo' || !endsAt || endsAt <= now) return 'past'
  return event.taken >= event.capacity ? 'full' : 'open'
}

/* ---------- Administrace ---------- */

export type AdminEventScope = 'nadchazejici' | 'probehle' | 'vse'

/**
 * Akce pro administraci. „Nadcházející“ = ještě neskončené + koncepty bez termínu,
 * „Proběhlé“ = skončené (nejnovější první).
 */
export function listAdminEvents(scope: AdminEventScope, now = nowIso()): CourseEvent[] {
  const where =
    scope === 'nadchazejici'
      ? `WHERE e.start_at IS NULL OR COALESCE(e.end_at, e.start_at) > ?`
      : scope === 'probehle'
        ? `WHERE e.start_at IS NOT NULL AND COALESCE(e.end_at, e.start_at) <= ?`
        : `WHERE ? IS NOT NULL`
  const order = scope === 'probehle' ? 'e.start_at DESC' : '(e.start_at IS NULL), e.start_at ASC'
  return all<EventRow>(`${SELECT} ${where} ORDER BY ${order}, e.id DESC`, now).map(toEvent)
}

/** Unikátní slug pro URL (/akce/slug). Při shodě přidá -2, -3 … */
function uniqueSlug(title: string, exceptId?: number): string {
  const base = slugify(title) || 'akce'
  let slug = base
  for (let i = 2; get('SELECT 1 FROM events WHERE slug = ? AND id IS NOT ?', slug, exceptId ?? null); i++) {
    slug = `${base}-${i}`
  }
  return slug
}

function dataParams(d: EventData): Param[] {
  return [
    d.title,
    d.type,
    d.start,
    d.end,
    d.place,
    d.lecturer,
    d.priceCzk,
    d.capacity,
    d.perex,
    JSON.stringify(d.program),
    d.audience,
    d.status,
    d.published ? 1 : 0,
  ]
}

export function createEvent(d: EventData): number {
  const now = nowIso()
  const result = run(
    `INSERT INTO events (title, type, start_at, end_at, place, lecturer, price_czk, capacity, perex, program, audience,
       status, published, slug, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ...dataParams(d),
    uniqueSlug(d.title),
    now,
    now,
  )
  return Number(result.lastInsertRowid)
}

/**
 * Uloží změny. Slug (adresa stránky) se mění jen u akce, která ještě nebyla na webu vidět,
 * aby nepřestaly fungovat rozeslané odkazy.
 */
export function updateEvent(id: number, d: EventData, wasPublic: boolean) {
  const slugSql = wasPublic ? '' : ', slug = ?'
  const slugParam: Param[] = wasPublic ? [] : [uniqueSlug(d.title, id)]
  run(
    `UPDATE events SET title = ?, type = ?, start_at = ?, end_at = ?, place = ?, lecturer = ?, price_czk = ?,
       capacity = ?, perex = ?, program = ?, audience = ?, status = ?, published = ?, updated_at = ?${slugSql}
     WHERE id = ?`,
    ...dataParams(d),
    nowIso(),
    ...slugParam,
    id,
  )
}

export function setEventPublished(id: number, published: boolean) {
  run('UPDATE events SET published = ?, updated_at = ? WHERE id = ?', published ? 1 : 0, nowIso(), id)
}

/** Kopie akce jako koncept bez termínu a bez rezervací */
export function duplicateEvent(source: CourseEvent): number {
  return createEvent({
    title: source.title.length > 112 ? source.title : `${source.title} (kopie)`,
    type: source.type,
    lecturer: source.lecturer,
    start: null,
    end: null,
    place: source.place,
    priceCzk: source.priceCzk,
    capacity: source.capacity,
    perex: source.perex,
    program: source.program,
    audience: source.audience,
    status: 'koncept',
    published: false,
  })
}

/** Smaže akci včetně rezervací (ON DELETE CASCADE) */
export function deleteEvent(id: number) {
  run('DELETE FROM events WHERE id = ?', id)
}
