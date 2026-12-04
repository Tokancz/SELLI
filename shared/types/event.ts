/**
 * Akce (kurz, webinář). Odpovídá typu `Event` z handoffu; pojmenováno CourseEvent,
 * aby se neplietlo s DOM typem Event.
 */
export type EventType = 'webinar' | 'prezencni' | 'individualni'
export type EventStatus = 'koncept' | 'zverejneno' | 'probehlo' | 'zruseno'

export interface CourseEvent {
  id: number
  slug: string
  title: string
  type: EventType
  /** ISO 8601 (UTC). U konceptu může chybět. */
  start: string | null
  end: string | null
  /** null = online */
  place: string | null
  lecturer: string
  /** null = cena zatím nezadaná („Cena na dotaz“) */
  priceCzk: number | null
  capacity: number
  /** počet obsazených míst (součet osob z nezrušených rezervací) */
  taken: number
  perex: string
  program: string[]
  audience: string
  status: EventStatus
  published: boolean
}

/** Stav akce z pohledu návštěvníka webu */
export type PublicAvailability = 'open' | 'full' | 'past' | 'cancelled'

export interface PublicEventDetail {
  event: CourseEvent
  availability: PublicAvailability
}

export const EVENT_TYPES: Record<EventType, { label: string; plural: string; filter: string }> = {
  webinar: { label: 'Webinář', plural: 'Webináře', filter: 'Webináře' },
  prezencni: { label: 'Prezenční kurz', plural: 'Prezenční kurzy', filter: 'Prezenční' },
  individualni: { label: 'Individuální kurz', plural: 'Individuální kurzy', filter: 'Individuální' },
}

export const EVENT_STATUSES: Record<EventStatus, string> = {
  koncept: 'Koncept',
  zverejneno: 'Zveřejněno',
  probehlo: 'Proběhlo',
  zruseno: 'Zrušeno',
}

export function freeSeats(event: Pick<CourseEvent, 'capacity' | 'taken'>): number {
  return Math.max(0, event.capacity - event.taken)
}
