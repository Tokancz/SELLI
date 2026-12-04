/**
 * Formátování dat, cen a počtů pro češtinu. Vše v časovém pásmu Europe/Prague,
 * aby server i prohlížeč vykreslily totéž (bez rozdílu při hydrataci).
 */
export const TIME_ZONE = 'Europe/Prague'

const NBSP = ' '

function parts(iso: string, options: Intl.DateTimeFormatOptions): Record<string, string> {
  const out: Record<string, string> = {}
  for (const p of new Intl.DateTimeFormat('cs-CZ', { timeZone: TIME_ZONE, ...options }).formatToParts(new Date(iso))) {
    out[p.type] = p.value
  }
  return out
}

/** Datum a čas v Praze jako čísla */
export function pragueParts(iso: string) {
  const p = parts(iso, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'long',
  })
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    weekday: p.weekday ?? '',
  }
}

/** „ledna“, „února“ … (2. pád) */
export function monthGenitive(iso: string): string {
  return parts(iso, { day: 'numeric', month: 'long' }).month ?? ''
}

export function formatTime(iso: string): string {
  const { hour, minute } = pragueParts(iso)
  return `${hour}:${String(minute).padStart(2, '0')}`
}

/** „9:00–12:00“ */
export function formatTimeRange(start: string, end: string | null): string {
  return end ? `${formatTime(start)}–${formatTime(end)}` : formatTime(start)
}

/** „13. 1. 2027“ */
export function formatDate(iso: string, withYear = true): string {
  const { day, month, year } = pragueParts(iso)
  return withYear ? `${day}.${NBSP}${month}.${NBSP}${year}` : `${day}.${NBSP}${month}.`
}

const WEEKDAY_SHORT: Record<string, string> = {
  pondělí: 'Po',
  úterý: 'Út',
  středa: 'St',
  čtvrtek: 'Čt',
  pátek: 'Pá',
  sobota: 'So',
  neděle: 'Ne',
}

export function weekdayShort(iso: string): string {
  const w = pragueParts(iso).weekday
  return WEEKDAY_SHORT[w] ?? w
}

/** „St 13. 1. 2027, 9:00–12:00“ */
export function formatDateTimeShort(start: string, end: string | null, withYear = true): string {
  return `${weekdayShort(start)} ${formatDate(start, withYear)}, ${formatTimeRange(start, end)}`
}

/** „středa 13. 1. 2027, 9:00–12:00“ */
export function formatDateTimeLong(start: string, end: string | null): string {
  return `${pragueParts(start).weekday} ${formatDate(start)}, ${formatTimeRange(start, end)}`
}

/** České tvary podle počtu: plural(4, 'místo', 'místa', 'míst') */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one
  if (n >= 2 && n <= 4) return few
  return many
}

/** „3 hodiny“, „1,5 hodiny“, „6 hodin“ */
export function formatDuration(start: string, end: string | null): string {
  if (!end) return ''
  const minutes = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (minutes <= 0) return ''
  if (minutes < 60) return `${minutes} minut`
  const hours = minutes / 60
  if (!Number.isInteger(hours)) {
    return `${hours.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} hodiny`
  }
  return `${hours} ${plural(hours, 'hodina', 'hodiny', 'hodin')}`
}

/** „1 500 Kč“, null → „Cena na dotaz“ */
export function formatPrice(czk: number | null): string {
  if (czk === null) return 'Cena na dotaz'
  if (czk === 0) return 'Zdarma'
  return `${czk.toLocaleString('cs-CZ').replace(/\s/g, NBSP)}${NBSP}Kč`
}

/** „4 volná místa z 12“, „Obsazeno“ */
export function formatSeats(free: number, capacity: number): string {
  if (free <= 0) return 'Obsazeno'
  return `${free} ${plural(free, 'volné místo', 'volná místa', 'volných míst')} z ${capacity}`
}

export function formatPlace(place: string | null): string {
  return place ?? 'online'
}

/** „1 osoba“, „2 osoby“, „5 osob“ */
export function formatPersons(n: number): string {
  return `${n} ${plural(n, 'osoba', 'osoby', 'osob')}`
}

/**
 * Převede místní datum a čas v Praze („2027-01-13“, „09:00“) na ISO v UTC.
 * Řeší letní/zimní čas bez externí knihovny.
 */
export function pragueLocalToIso(date: string, time: string): string {
  const [y, mo, d] = date.split('-').map(Number) as [number, number, number]
  const [h, mi] = time.split(':').map(Number) as [number, number]
  const asUtc = Date.UTC(y, mo - 1, d, h, mi)
  const offsetAt = (ms: number) => {
    const p = pragueParts(new Date(ms).toISOString())
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms
  }
  let result = asUtc - offsetAt(asUtc)
  result = asUtc - offsetAt(result)
  return new Date(result).toISOString()
}

/** Opačný směr: ISO → { date: '2027-01-13', time: '09:00' } v Praze */
export function isoToPragueLocal(iso: string): { date: string; time: string } {
  const p = pragueParts(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return { date: `${p.year}-${pad(p.month)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` }
}

/** URL slug z názvu: „ÚČTO: roční uzávěrka“ → „ucto-rocni-uzaverka“ */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
