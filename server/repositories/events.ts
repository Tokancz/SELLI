import type { CourseEvent, EventStatus, EventType, PublicAvailability } from '#shared/types/event'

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
