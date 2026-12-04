/**
 * Pohyb přes anime.js. Pravidla z handoffu:
 * - jediný samovolný pohyb je „zapsání“ obsazených míst (SeatTally), ostatní jen jako reakce na akci uživatele,
 * - s prefers-reduced-motion je vše hned v konečném stavu,
 * - na animaci nikdy nečeká obsah ani ovládání.
 *
 * anime.js se načítá líně (dynamický import) až na klientu, kdy je animace opravdu potřeba,
 * takže nezvětšuje první načtení stránky.
 */

/** Má uživatel zapnuté omezení pohybu? (Na serveru vždy true – animace běží jen v prohlížeči.) */
export function isMotionReduced(): boolean {
  return !import.meta.client || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Křivka --ease-out z tokenů */
export const EASE_OUT_POINTS: [number, number, number, number] = [0.2, 0.7, 0.3, 1]

/** Načte část anime.js; při chybě (offline, blokovaný soubor) vrátí null – obsah se pak ukáže bez animace. */
async function safeImport<T>(load: () => Promise<T>): Promise<T | null> {
  if (!import.meta.client) return null
  try {
    return await load()
  } catch {
    return null
  }
}

/** animate + stagger + úklid inline stylů + křivka z tokenů */
export function loadAnime() {
  return safeImport(async () => {
    const [{ animate }, { stagger, cleanInlineStyles }, { cubicBezier }] = await Promise.all([
      import('animejs/animation'),
      import('animejs/utils'),
      import('animejs/easings/cubic-bezier'),
    ])
    return { animate, stagger, cleanInlineStyles, easeOut: cubicBezier(...EASE_OUT_POINTS) }
  })
}

/** Kreslení SVG čáry (fajfka potvrzení) */
export function loadDraw() {
  return safeImport(async () => {
    const [base, { createDrawable }] = await Promise.all([loadAnime(), import('animejs/svg')])
    if (!base) throw new Error('anime.js se nenačetl')
    return { ...base, createDrawable }
  })
}

/** Plynulé přeskládání seznamu (filtr termínů) */
export function loadLayout() {
  return safeImport(async () => {
    const [base, { createLayout }] = await Promise.all([loadAnime(), import('animejs/layout')])
    if (!base) throw new Error('anime.js se nenačetl')
    return { ...base, createLayout }
  })
}

/** Hodnota CSS proměnné z tokenů, např. cssToken('--color-ink') */
export function cssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}
