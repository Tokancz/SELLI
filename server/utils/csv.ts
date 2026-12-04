import type { H3Event } from 'h3'
import { RESERVATION_KINDS, RESERVATION_STATUSES, type AdminReservation } from '#shared/types/admin'

/**
 * CSV pro Excel v češtině: oddělovač středník, UTF-8 s BOM (jinak Excel rozbije diakritiku).
 * Hodnoty začínající =, +, -, @ dostanou apostrof, aby je tabulkový procesor nespustil jako vzorec.
 */
function cell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text) && !/^\+?\d[\d\s]*$/.test(text)) text = `'${text}`
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(header: string[], rows: Array<Array<string | number | null | undefined>>): string {
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n'
}

function localDateTime(iso: string | null): string {
  return iso ? `${formatDate(iso)} ${formatTime(iso)}` : ''
}

export function reservationsCsv(list: AdminReservation[]): string {
  return toCsv(
    ['Číslo', 'Akce', 'Termín akce', 'Druh', 'Stav', 'Osob', 'Jméno', 'E-mail', 'Telefon', 'Firma', 'IČO', 'DIČ',
      'Fakturační název', 'Fakturační adresa', 'Poznámka', 'Novinky e-mailem', 'Přijato', 'Osobní údaje smazány'],
    list.map((r) => [
      r.number,
      r.eventTitle,
      localDateTime(r.eventStart),
      RESERVATION_KINDS[r.kind],
      RESERVATION_STATUSES[r.status],
      r.persons,
      r.name,
      r.email,
      r.phone,
      r.company,
      r.ico,
      r.billing?.dic,
      r.billing?.name,
      r.billing?.address,
      r.note,
      r.newsletter ? 'ano' : 'ne',
      localDateTime(r.createdAt),
      r.personalDataDeletedAt ? localDateTime(r.personalDataDeletedAt) : '',
    ]),
  )
}

export function sendCsv(event: H3Event, filename: string, csv: string) {
  setResponseHeaders(event, {
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': `attachment; filename="${filename}"`,
  })
  return csv
}
