import type { AdminInquiry } from '#shared/types/admin'

interface InquiryRow {
  id: number
  topic: string | null
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  message: string | null
  details: string | null
  handled: number
  created_at: string
}

function toInquiry(r: InquiryRow): AdminInquiry {
  let details: AdminInquiry['details'] = null
  try {
    details = r.details ? (JSON.parse(r.details) as AdminInquiry['details']) : null
  } catch {
    details = null
  }
  return {
    id: r.id,
    kind: r.topic ?? 'kontakt',
    name: r.name,
    email: r.email,
    phone: r.phone,
    company: r.company,
    message: r.message,
    details,
    handled: r.handled === 1,
    createdAt: r.created_at,
  }
}

export function listInquiries(handled?: boolean): AdminInquiry[] {
  const where = handled === undefined ? '' : `WHERE handled = ${handled ? 1 : 0}`
  return all<InquiryRow>(`SELECT * FROM contact_messages ${where} ORDER BY created_at DESC, id DESC`).map(toInquiry)
}

export function countOpenInquiries(): number {
  return get<{ n: number }>('SELECT COUNT(*) AS n FROM contact_messages WHERE handled = 0')?.n ?? 0
}

export function setInquiryHandled(id: number, handled: boolean): boolean {
  return run('UPDATE contact_messages SET handled = ? WHERE id = ?', handled ? 1 : 0, id).changes > 0
}

/** Zpráva obsahuje jen osobní údaje a text – po vyřízení ji jde celou smazat */
export function deleteInquiry(id: number): boolean {
  return run('DELETE FROM contact_messages WHERE id = ?', id).changes > 0
}
