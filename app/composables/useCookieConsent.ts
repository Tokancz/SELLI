/**
 * Souhlas s cookies (GDPR + § 89 zákona o elektronických komunikacích).
 *
 * - Volba se ukládá do nezbytné cookie `selli_consent` na 12 měsíců.
 * - Dokud uživatel nerozhodne, žádné volitelné skripty se nenačtou.
 * - Volitelné skripty registrujte přes `onConsent('analytics', () => ...)` v pluginu
 *   `plugins/consent-scripts.client.ts`.
 */
export type ConsentCategory = 'analytics' | 'marketing'

export interface ConsentState {
  v: 1
  analytics: boolean
  marketing: boolean
  /** ISO datum udělení – pro doložení souhlasu */
  at: string
}

const COOKIE_NAME = 'selli_consent'
const MAX_AGE = 60 * 60 * 24 * 365 // 12 měsíců

type Listener = { category: ConsentCategory; run: () => void; done: boolean }
const listeners: Listener[] = []

export function useCookieConsent() {
  const cookie = useCookie<ConsentState | null>(COOKIE_NAME, {
    maxAge: MAX_AGE,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  })
  const settingsOpen = useState('cookie-settings-open', () => false)

  const decided = computed(() => cookie.value?.v === 1)

  function granted(category: ConsentCategory): boolean {
    return cookie.value?.[category] === true
  }

  function runListeners() {
    if (!import.meta.client) return
    for (const l of listeners) {
      if (!l.done && granted(l.category)) {
        l.done = true
        l.run()
      }
    }
  }

  function save(choice: { analytics: boolean; marketing: boolean }) {
    const hadOptional = granted('analytics') || granted('marketing')
    cookie.value = { v: 1, analytics: choice.analytics, marketing: choice.marketing, at: new Date().toISOString() }
    settingsOpen.value = false
    runListeners()
    // Odvolání souhlasu: už načtené skripty nejde „odnačíst“, proto stránku obnovíme.
    const nowOptional = choice.analytics || choice.marketing
    if (import.meta.client && hadOptional && !nowOptional) window.location.reload()
  }

  return {
    consent: cookie,
    decided,
    settingsOpen,
    granted,
    acceptAll: () => save({ analytics: true, marketing: true }),
    rejectAll: () => save({ analytics: false, marketing: false }),
    save,
    openSettings: () => (settingsOpen.value = true),
    closeSettings: () => (settingsOpen.value = false),
    /** Spustí `run` jednou, až (nebo jakmile) je udělen souhlas s danou kategorií. */
    onConsent(category: ConsentCategory, run: () => void) {
      const l: Listener = { category, run, done: false }
      listeners.push(l)
      runListeners()
    },
  }
}
