import { randomUUID } from 'node:crypto'
import type { ReservationInput } from '#shared/utils/validation'
import { normalizePhone } from '#shared/utils/validation'
import type { Param } from '../utils/db'

import type { AdminReservation, BillingInfo, ReservationKind, ReservationStatus } from '#shared/types/admin'

export type { ReservationKind, ReservationStatus }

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
  confirmation_sent_at: string | null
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

/* ---------- Administrace ---------- */

type AdminRow = ReservationRow & { event_title: string; event_start: string | null }

function toAdmin(row: AdminRow): AdminReservation {
  let billing: BillingInfo | null = null
  try {
    billing = row.billing ? (JSON.parse(row.billing) as BillingInfo) : null
  } catch {
    billing = null
  }
  return {
    id: row.id,
    number: row.number,
    eventId: row.event_id,
    eventTitle: row.event_title,
    eventStart: row.event_start,
    kind: row.kind,
    status: row.status,
    persons: row.persons,
    name: row.name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    ico: row.ico,
    billing,
    note: row.note,
    newsletter: row.newsletter === 1,
    createdAt: row.created_at,
    personalDataDeletedAt: row.personal_data_deleted_at,
    confirmationSentAt: row.confirmation_sent_at,
  }
}

const ADMIN_SELECT = /* sql */ `
  SELECT r.*, e.title AS event_title, e.start_at AS event_start
  FROM reservations r JOIN events e ON e.id = r.event_id`

export interface ReservationFilter {
  eventId?: number
  status?: ReservationStatus
  kind?: ReservationKind
  /** hledání ve jméně, e-mailu, firmě a čísle rezervace */
  q?: string
  limit?: number
}

export function listAdminReservations(filter: ReservationFilter = {}): AdminReservation[] {
  const where: string[] = []
  const params: Param[] = []
  if (filter.eventId) {
    where.push('r.event_id = ?')
    params.push(filter.eventId)
  }
  if (filter.status) {
    where.push('r.status = ?')
    params.push(filter.status)
  }
  if (filter.kind) {
    where.push('r.kind = ?')
    params.push(filter.kind)
  }
  if (filter.q) {
    where.push(`(r.name LIKE ? ESCAPE '\\' OR r.email LIKE ? ESCAPE '\\' OR r.company LIKE ? ESCAPE '\\' OR r.number LIKE ? ESCAPE '\\')`)
    const like = `%${filter.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`
    params.push(like, like, like, like)
  }
  const sql = `${ADMIN_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY r.created_at DESC, r.id DESC ${filter.limit ? `LIMIT ${Math.floor(filter.limit)}` : ''}`
  return all<AdminRow>(sql, ...params).map(toAdmin)
}

export function findAdminReservation(id: number): AdminReservation | null {
  const row = get<AdminRow>(`${ADMIN_SELECT} WHERE r.id = ?`, id)
  return row ? toAdmin(row) : null
}

export function setReservationStatus(id: number, status: ReservationStatus) {
  run('UPDATE reservations SET status = ?, updated_at = ? WHERE id = ?', status, nowIso(), id)
}

export function markConfirmationSent(id: number) {
  run('UPDATE reservations SET confirmation_sent_at = ? WHERE id = ?', nowIso(), id)
}

/**
 * „Smazat osobní údaje“ (GDPR): odstraní jméno, kontakty, firmu, fakturační údaje a poznámku.
 * Počet osob a stav zůstanou, takže obsazenost akce se nezmění.
 */
export function anonymizeReservation(id: number) {
  const now = nowIso()
  run(
    `UPDATE reservations SET name = NULL, email = NULL, phone = NULL, company = NULL, ico = NULL, billing = NULL,
       note = NULL, newsletter = 0, newsletter_consent_at = NULL, public_token = NULL,
       personal_data_deleted_at = ?, updated_at = ?
     WHERE id = ?`,
    now,
    now,
    id,
  )
}
