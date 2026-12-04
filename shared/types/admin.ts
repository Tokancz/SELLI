/**
 * Typy dat, která vrací API administrace (/api/admin/*).
 */
import type { CourseEvent } from './event'

export type ReservationKind = 'rezervace' | 'zajem'
export type ReservationStatus = 'nova' | 'potvrzena' | 'zrusena'

export const RESERVATION_STATUSES: Record<ReservationStatus, string> = {
  nova: 'Nová',
  potvrzena: 'Potvrzená',
  zrusena: 'Zrušená',
}

export const RESERVATION_KINDS: Record<ReservationKind, string> = {
  rezervace: 'Rezervace',
  zajem: 'Zájem o další termín',
}

export interface BillingInfo {
  ico: string
  dic: string | null
  name: string
  address: string
}

export interface AdminReservation {
  id: number
  number: string
  eventId: number
  eventTitle: string
  eventStart: string | null
  kind: ReservationKind
  status: ReservationStatus
  persons: number
  /** null = osobní údaje smazané */
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  ico: string | null
  billing: BillingInfo | null
  note: string | null
  newsletter: boolean
  createdAt: string
  personalDataDeletedAt: string | null
  /** kdy odešel zákazníkovi e-mail „Rezervace potvrzena“ */
  confirmationSentAt: string | null
}

/** Výsledek změny stavu: e-mail zákazníkovi při potvrzení (sent), selhal (failed), nebo se neposílal (skipped) */
export interface ReservationStatusResult {
  reservation: AdminReservation
  mail: 'sent' | 'failed' | 'skipped'
}

export interface AdminEventDetail {
  event: CourseEvent
  reservations: AdminReservation[]
}

export interface AdminOverview {
  nextEvent: CourseEvent | null
  newReservationsCount: number
  occupancy: { taken: number; capacity: number }
  upcoming: CourseEvent[]
  newReservations: AdminReservation[]
}

export interface AdminNewsItem {
  id: number
  slug: string
  title: string
  body: string
  publishedAt: string | null
  published: boolean
  updatedAt: string
}

export interface AdminServiceCategory {
  id: number
  key: string
  title: string
  description: string
  visible: boolean
}

export interface AdminInquiry {
  id: number
  kind: string
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  message: string | null
  details: { place?: string; term?: string; topics?: string[] } | null
  handled: boolean
  createdAt: string
}
