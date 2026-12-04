import { randomUUID } from 'node:crypto'
import type { ReservationInput } from '#shared/utils/validation'
import { normalizePhone } from '#shared/utils/validation'

export type ReservationKind = 'rezervace' | 'zajem'
export type ReservationStatus = 'nova' | 'potvrzena' | 'zrusena'

export interface ReservationRow {
  id: number
  event_id: number
  number: string
  kind: ReservationKind
  status: ReservationStatus
  persons: number
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  ico: string | null
  billing: string | null
  note: string | null
  newsletter: number
  terms_accepted_at: string | null
  newsletter_consent_at: string | null
  personal_data_deleted_at: string | null
  public_token: string | null
  created_at: string
  updated_at: string
}

/** Číslo rezervace ve tvaru ROK-NNNN (např. 2027-0001). Formát je otevřený bod z handoffu. */
function nextNumber(year: number): string {
  const last = get<{ number: string }>(
    `SELECT number FROM reservations WHERE number LIKE ? ORDER BY number DESC LIMIT 1`,
    `${year}-%`,
  )
  const seq = last ? Number(last.number.split('-')[1]) + 1 : 1
  return `${year}-${String(seq).padStart(4, '0')}`
}

export function insertReservation(eventId: number, kind: ReservationKind, input: ReservationInput): ReservationRow {
  const now = nowIso()
  const token = randomUUID()
  const number = nextNumber(new Date().getFullYear())
  const isBooking = kind === 'rezervace'
  run(
    `INSERT INTO reservations
      (event_id, number, kind, status, persons, name, email, phone, company, ico, note,
       newsletter, newsletter_consent_at, terms_accepted_at, public_token, created_at, updated_at)
     VALUES (?, ?, ?, 'nova', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    eventId,
    number,
    kind,
    isBooking ? input.persons : 0,
    input.name.trim(),
    input.email.trim().toLowerCase(),
    normalizePhone(input.phone),
    isBooking ? input.company.trim() || null : null,
    isBooking ? input.ico.replace(/\s/g, '') || null : null,
    input.note.trim() || null,
    input.newsletter ? 1 : 0,
    input.newsletter ? now : null,
    now,
    token,
    now,
    now,
  )
  return get<ReservationRow>('SELECT * FROM reservations WHERE public_token = ?', token)!
}

export function findReservationByToken(token: string): ReservationRow | null {
  return get<ReservationRow>('SELECT * FROM reservations WHERE public_token = ?', token) ?? null
}

export function setReservationBilling(id: number, billing: unknown) {
  run('UPDATE reservations SET billing = ?, updated_at = ? WHERE id = ?', JSON.stringify(billing), nowIso(), id)
}
