import type { H3Event } from 'h3'

/**
 * Jednoduchý limit odeslání formulářů v paměti (proti spamu a opakovanému odeslání).
 * IP adresu nikam neukládáme, drží se jen v paměti po dobu okna.
 */
const hits = new Map<string, number[]>()

export function assertRateLimit(
  event: H3Event,
  key: string,
  max = 5,
  windowMs = 10 * 60 * 1000,
  message = 'Odeslali jste formulář už několikrát za sebou. Zkuste to za pár minut, nebo nám zavolejte.',
) {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  const id = `${key}:${ip}`
  const now = Date.now()
  const recent = (hits.get(id) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= (import.meta.dev ? max * 10 : max)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Příliš mnoho pokusů',
      data: { message },
    })
  }
  recent.push(now)
  hits.set(id, recent)
  // úklid, ať mapa neroste donekonečna
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
  }
}
