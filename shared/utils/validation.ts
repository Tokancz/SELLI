/**
 * Validace formulářů – stejný kód běží v prohlížeči (okamžitá zpětná vazba)
 * i na serveru (jediná skutečná kontrola). Hlášky podle návrhu.
 */
import { plural } from './format'


export interface FieldError {
  /** krátký text do souhrnu chyb nad formulářem */
  summary: string
  /** text pod polem */
  message: string
}

export type FormErrors<K extends string = string> = Partial<Record<K, FieldError>>

export interface ReservationInput {
  name: string
  email: string
  phone: string
  company: string
  ico: string
  persons: number
  note: string
  terms: boolean
  newsletter: boolean
  /** past na roboty – skryté pole, člověk ho nevyplní */
  website?: string
}

export type ReservationField = Exclude<keyof ReservationInput, 'website' | 'newsletter'>

export const NOTE_MAX = 1000

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-().]/g, '')
}

/** 9 číslic, volitelně s předvolbou +420 / 00420 */
export function isValidPhone(phone: string): boolean {
  return /^(?:\+420|00420)?\d{9}$/.test(normalizePhone(phone))
}

/** IČO: 8 číslic včetně kontrolní číslice (mod 11) */
export function isValidIco(ico: string): boolean {
  const digits = ico.replace(/\s/g, '')
  if (!/^\d{8}$/.test(digits)) return false
  const sum = digits
    .slice(0, 7)
    .split('')
    .reduce((acc, d, i) => acc + Number(d) * (8 - i), 0)
  const check = (11 - (sum % 11)) % 10
  return check === Number(digits[7])
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim()) && email.length <= 200
}

/**
 * @param mode 'rezervace' = běžná rezervace, 'zajem' = akce je obsazená (bez fakturačních údajů a počtu osob)
 * @param maxPersons počet volných míst
 */
export function validateReservation(
  input: ReservationInput,
  mode: 'rezervace' | 'zajem',
  maxPersons: number,
): FormErrors<ReservationField> {
  const errors: FormErrors<ReservationField> = {}

  if (!input.name.trim()) {
    errors.name = { summary: 'Chybí jméno a příjmení', message: 'Vyplňte jméno a příjmení.' }
  } else if (input.name.length > 120) {
    errors.name = { summary: 'Jméno je příliš dlouhé', message: 'Jméno může mít nejvýš 120 znaků.' }
  }

  if (!input.email.trim()) {
    errors.email = { summary: 'Chybí e-mail', message: 'Vyplňte e-mail, pošleme na něj potvrzení.' }
  } else if (!isValidEmail(input.email)) {
    errors.email = { summary: 'E-mail není celý', message: 'Zadejte celý e-mail, např. jana@firma.cz' }
  }

  if (!input.phone.trim()) {
    errors.phone = { summary: 'Chybí telefon', message: 'Vyplňte telefon, ať vás můžeme zastihnout.' }
  } else if (!isValidPhone(input.phone)) {
    errors.phone = { summary: 'Telefon nemá správný tvar', message: 'Zadejte 9 číslic, např. 604 123 456.' }
  }

  if (mode === 'rezervace') {
    if (input.ico.trim() && !isValidIco(input.ico)) {
      errors.ico = { summary: 'IČO nemá správný tvar', message: 'IČO má 8 číslic, např. 49096893.' }
    }
    if (input.company.length > 200) {
      errors.company = { summary: 'Název firmy je příliš dlouhý', message: 'Název firmy může mít nejvýš 200 znaků.' }
    }
    if (!Number.isInteger(input.persons) || input.persons < 1 || input.persons > maxPersons) {
      errors.persons = {
        summary: 'Počet osob je víc než volných míst',
        message:
          maxPersons > 0
            ? `Vyberte 1 až ${maxPersons} ${plural(maxPersons, 'osobu', 'osoby', 'osob')}.`
            : 'Na tento termín už nejsou volná místa.',
      }
    }
  }

  if (input.note.length > NOTE_MAX) {
    errors.note = {
      summary: 'Poznámka je příliš dlouhá',
      message: `Poznámka může mít nejvýš ${NOTE_MAX} znaků (teď ${input.note.length}).`,
    }
  }

  if (!input.terms) {
    errors.terms = {
      summary: 'Chybí souhlas s obchodními podmínkami',
      message:
        mode === 'zajem'
          ? 'Bez souhlasu s podmínkami nelze zájem odeslat.'
          : 'Bez souhlasu s podmínkami nelze rezervaci odeslat.',
    }
  }

  return errors
}

/** Typy poptávek z formulářů (kontakt, individuální kurz, účetní služby, poradenství) */
export type InquiryKind = 'kontakt' | 'individualni-kurz' | 'ucetni-sluzby' | 'poradenstvi'

export const INQUIRY_LABELS: Record<InquiryKind, string> = {
  kontakt: 'Zpráva z kontaktního formuláře',
  'individualni-kurz': 'Poptávka individuálního kurzu',
  'ucetni-sluzby': 'Poptávka účetních služeb',
  poradenstvi: 'Poptávka poradenství',
}

/** Témata individuálního kurzu (podle současné nabídky SELLI) */
export const COURSE_TOPICS = [
  'Základy programu ÚČTO',
  'DPH a kontrolní hlášení',
  'Bankovní výpisy',
  'Mzdy a zaměstnanci',
  'Kniha jízdy',
  'GDPR a ÚČTO',
  'Funkční klávesy a zrychlení práce',
  'Pro pokročilé uživatele',
] as const

export const COURSE_PLACES = ['Online', 'U nás v Žatci', 'U vás ve firmě'] as const

export interface InquiryInput {
  kind: InquiryKind
  name: string
  email: string
  phone: string
  company: string
  message: string
  /** jen individuální kurz */
  place: string
  term: string
  topics: string[]
  website?: string
}

export type InquiryField = 'name' | 'email' | 'phone' | 'company' | 'message' | 'place' | 'term' | 'topics'

export const MESSAGE_MAX = 3000

export function validateInquiry(input: InquiryInput): FormErrors<InquiryField> {
  const errors: FormErrors<InquiryField> = {}
  if (!input.name.trim()) {
    errors.name = { summary: 'Chybí jméno a příjmení', message: 'Vyplňte jméno a příjmení.' }
  } else if (input.name.length > 120) {
    errors.name = { summary: 'Jméno je příliš dlouhé', message: 'Jméno může mít nejvýš 120 znaků.' }
  }
  if (!input.email.trim()) {
    errors.email = { summary: 'Chybí e-mail', message: 'Vyplňte e-mail, ať vám můžeme odpovědět.' }
  } else if (!isValidEmail(input.email)) {
    errors.email = { summary: 'E-mail není celý', message: 'Zadejte celý e-mail, např. jana@firma.cz' }
  }
  if (input.phone.trim() && !isValidPhone(input.phone)) {
    errors.phone = { summary: 'Telefon nemá správný tvar', message: 'Zadejte 9 číslic, např. 604 123 456.' }
  }
  if (input.company.length > 200) {
    errors.company = { summary: 'Název firmy je příliš dlouhý', message: 'Název firmy může mít nejvýš 200 znaků.' }
  }
  if (input.term.length > 200) {
    errors.term = { summary: 'Termín je příliš dlouhý', message: 'Napište termín stručně, nejvýš 200 znaků.' }
  }
  if (input.place && !(COURSE_PLACES as readonly string[]).includes(input.place)) {
    errors.place = { summary: 'Neplatné místo', message: 'Vyberte jedno z nabízených míst.' }
  }
  if (input.topics.some((t) => !(COURSE_TOPICS as readonly string[]).includes(t))) {
    errors.topics = { summary: 'Neplatné téma', message: 'Vyberte témata z nabídky.' }
  }

  const needsMessage = input.kind !== 'individualni-kurz' || input.topics.length === 0
  if (needsMessage && !input.message.trim()) {
    errors.message =
      input.kind === 'individualni-kurz'
        ? { summary: 'Chybí témata kurzu', message: 'Vyberte aspoň jedno téma, nebo napište, co potřebujete.' }
        : { summary: 'Chybí zpráva', message: 'Napište, s čím vám můžeme pomoct.' }
  } else if (input.message.length > MESSAGE_MAX) {
    errors.message = {
      summary: 'Zpráva je příliš dlouhá',
      message: `Zpráva může mít nejvýš ${MESSAGE_MAX} znaků (teď ${input.message.length}).`,
    }
  }
  return errors
}

export function hasErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0
}
