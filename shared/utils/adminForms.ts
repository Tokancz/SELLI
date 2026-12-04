/**
 * Formuláře administrace (akce, aktualita): převod mezi daty a poli formuláře a validace.
 * Běží v prohlížeči i na serveru, server kontroluje vždy znovu.
 */
import type { CourseEvent, EventStatus, EventType } from '../types/event'
import { EVENT_STATUSES, EVENT_TYPES } from '../types/event'
import { isoToPragueLocal, pragueLocalToIso } from './format'
import { SITE } from './site'
import type { FormErrors } from './validation'

export const DEFAULT_PLACE = `${SITE.street}, ${SITE.city}`

export interface EventForm {
  title: string
  type: EventType
  lecturer: string
  /** YYYY-MM-DD, prázdné = termín zatím nezadán (jen u konceptu) */
  date: string
  from: string
  to: string
  online: boolean
  place: string
  /** text z pole; prázdné = „Cena na dotaz“ */
  price: string
  capacity: number | string
  perex: string
  /** témata, každé na řádku */
  program: string
  audience: string
  status: EventStatus
  published: boolean
}

export type EventFormField = keyof EventForm

export interface EventData {
  title: string
  type: EventType
  lecturer: string
  start: string | null
  end: string | null
  place: string | null
  priceCzk: number | null
  capacity: number
  perex: string
  program: string[]
  audience: string
  status: EventStatus
  published: boolean
}

export function emptyEventForm(): EventForm {
  return {
    title: '',
    type: 'webinar',
    lecturer: SITE.lecturer,
    date: '',
    from: '09:00',
    to: '12:00',
    online: true,
    place: DEFAULT_PLACE,
    price: '',
    capacity: 12,
    perex: '',
    program: '',
    audience: '',
    status: 'koncept',
    published: false,
  }
}

export function eventToForm(e: CourseEvent): EventForm {
  const start = e.start ? isoToPragueLocal(e.start) : null
  const end = e.end ? isoToPragueLocal(e.end) : null
  return {
    title: e.title,
    type: e.type,
    lecturer: e.lecturer,
    date: start?.date ?? '',
    from: start?.time ?? '09:00',
    to: end?.time ?? '',
    online: e.place === null,
    place: e.place ?? DEFAULT_PLACE,
    price: e.priceCzk === null ? '' : String(e.priceCzk),
    capacity: e.capacity,
    perex: e.perex,
    program: e.program.join('\n'),
    audience: e.audience,
    status: e.status,
    published: e.published,
  }
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function parsePrice(price: string): number | null | 'invalid' {
  const clean = price.replace(/[\s ]/g, '').replace(/(Kč|,-|\.-)$/i, '')
  if (!clean) return null
  return /^\d{1,7}$/.test(clean) ? Number(clean) : 'invalid'
}

export function programLines(program: string): string[] {
  return program
    .split('\n')
    .map((l) => l.replace(/^[\s•\-–*]+/, '').trim())
    .filter(Boolean)
}

/** @param taken obsazená místa (kapacita nesmí klesnout pod ně) */
export function validateEventForm(f: EventForm, taken = 0): FormErrors<EventFormField> {
  const errors: FormErrors<EventFormField> = {}

  if (!f.title.trim()) errors.title = { summary: 'Chybí název', message: 'Vyplňte název akce.' }
  else if (f.title.trim().length > 120)
    errors.title = { summary: 'Název je příliš dlouhý', message: `Název může mít nejvýš 120 znaků (teď ${f.title.trim().length}).` }

  if (!(f.type in EVENT_TYPES)) errors.type = { summary: 'Chybí typ', message: 'Vyberte typ akce.' }
  if (!(f.status in EVENT_STATUSES)) errors.status = { summary: 'Neplatný stav', message: 'Vyberte stav akce.' }
  if (f.lecturer.length > 120) errors.lecturer = { summary: 'Jméno lektora je příliš dlouhé', message: 'Nejvýš 120 znaků.' }

  const needsDate = f.status !== 'koncept' || f.published
  if (!f.date) {
    if (needsDate)
      errors.date = { summary: 'Chybí datum', message: 'Zveřejněná akce musí mít datum. Bez data ji uložte jako koncept.' }
  } else if (!DATE_RE.test(f.date) || Number.isNaN(Date.parse(f.date))) {
    errors.date = { summary: 'Datum nemá správný tvar', message: 'Zadejte datum, např. 13. 1. 2027.' }
  }
  if (f.date) {
    if (!TIME_RE.test(f.from)) errors.from = { summary: 'Chybí začátek', message: 'Zadejte čas začátku, např. 9:00.' }
    if (!TIME_RE.test(f.to)) errors.to = { summary: 'Chybí konec', message: 'Zadejte čas konce, např. 12:00.' }
    else if (TIME_RE.test(f.from) && f.to <= f.from)
      errors.to = { summary: 'Konec je před začátkem', message: 'Konec musí být později než začátek.' }
  }

  if (!f.online) {
    if (!f.place.trim()) errors.place = { summary: 'Chybí místo', message: 'Vyplňte adresu, kde se akce koná.' }
    else if (f.place.length > 200) errors.place = { summary: 'Adresa je příliš dlouhá', message: 'Nejvýš 200 znaků.' }
  }

  if (parsePrice(f.price) === 'invalid')
    errors.price = { summary: 'Cena nemá správný tvar', message: 'Zadejte celé číslo v Kč, např. 1500. Prázdné = „Cena na dotaz“.' }

  const capacity = Number(f.capacity)
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    errors.capacity = { summary: 'Chybí kapacita', message: 'Zadejte počet míst od 1 do 500.' }
  } else if (capacity < taken) {
    errors.capacity = {
      summary: 'Kapacita je menší než obsazenost',
      message: `Už je obsazeno ${taken} míst. Kapacitu nejde snížit pod tento počet, nejdřív zrušte některé rezervace.`,
    }
  }

  if (f.perex.length > 500) errors.perex = { summary: 'Krátký popis je příliš dlouhý', message: `Nejvýš 500 znaků (teď ${f.perex.length}).` }
  const lines = programLines(f.program)
  if (lines.length > 30 || lines.some((l) => l.length > 300))
    errors.program = { summary: 'Program je příliš dlouhý', message: 'Nejvýš 30 témat po 300 znacích.' }
  if (f.audience.length > 1000) errors.audience = { summary: 'Text „Pro koho“ je příliš dlouhý', message: 'Nejvýš 1000 znaků.' }

  return errors
}

/** Pole formuláře → data pro uložení (volat až po úspěšné validaci). */
export function formToEventData(f: EventForm): EventData {
  const price = parsePrice(f.price)
  return {
    title: f.title.trim(),
    type: f.type,
    lecturer: f.lecturer.trim() || SITE.lecturer,
    start: f.date ? pragueLocalToIso(f.date, f.from) : null,
    end: f.date ? pragueLocalToIso(f.date, f.to) : null,
    place: f.online ? null : f.place.trim(),
    priceCzk: price === 'invalid' ? null : price,
    capacity: Number(f.capacity),
    perex: f.perex.trim(),
    program: programLines(f.program),
    audience: f.audience.trim(),
    status: f.status,
    published: f.published,
  }
}

/* ---------- Aktuality ---------- */

export interface NewsForm {
  title: string
  body: string
  /** YYYY-MM-DD, od kdy se aktualita zobrazí */
  date: string
  published: boolean
}

export type NewsFormField = keyof NewsForm

export function validateNewsForm(f: NewsForm): FormErrors<NewsFormField> {
  const errors: FormErrors<NewsFormField> = {}
  if (!f.title.trim()) errors.title = { summary: 'Chybí titulek', message: 'Vyplňte titulek aktuality.' }
  else if (f.title.trim().length > 160) errors.title = { summary: 'Titulek je příliš dlouhý', message: 'Nejvýš 160 znaků.' }
  if (!f.body.trim()) errors.body = { summary: 'Chybí text', message: 'Napište text aktuality.' }
  else if (f.body.length > 20000) errors.body = { summary: 'Text je příliš dlouhý', message: 'Nejvýš 20 000 znaků.' }
  if (!f.date || !DATE_RE.test(f.date) || Number.isNaN(Date.parse(f.date)))
    errors.date = { summary: 'Chybí datum', message: 'Zadejte datum zveřejnění.' }
  return errors
}
