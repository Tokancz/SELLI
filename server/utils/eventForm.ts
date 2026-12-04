import type { H3Event } from 'h3'
import { emptyEventForm, type EventForm } from '#shared/utils/adminForms'

/** Načte tělo požadavku jako formulář akce; chybějící nebo podivné hodnoty nahradí výchozími. */
export async function readEventForm(event: H3Event): Promise<EventForm> {
  const body = ((await readBody<Partial<Record<keyof EventForm, unknown>>>(event)) ?? {}) as Partial<
    Record<keyof EventForm, unknown>
  >
  const d = emptyEventForm()
  const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : fallback)
  return {
    title: str(body.title, ''),
    type: str(body.type, d.type) as EventForm['type'],
    lecturer: str(body.lecturer, d.lecturer),
    date: str(body.date, ''),
    from: str(body.from, ''),
    to: str(body.to, ''),
    online: body.online !== false,
    place: str(body.place, ''),
    price: str(body.price, ''),
    capacity: str(body.capacity, ''),
    perex: str(body.perex, ''),
    program: str(body.program, ''),
    audience: str(body.audience, ''),
    status: str(body.status, d.status) as EventForm['status'],
    published: body.published === true,
  }
}
