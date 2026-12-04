/**
 * Místo pro volitelné skripty (analytika, marketing).
 * Načtou se AŽ po souhlasu v cookie liště. Zatím web žádné nepoužívá –
 * viz otevřený bod v handoffu „Rozhodnout, zda web použije analytické cookies“.
 * Pokud zůstane jen u nezbytných cookies, nastavte NUXT_PUBLIC_COOKIE_CONSENT=false
 * a lišta se přestane zobrazovat.
 */
export default defineNuxtPlugin(() => {
  const { onConsent } = useCookieConsent()

  onConsent('analytics', () => {
    // Příklad:
    // const s = document.createElement('script')
    // s.src = 'https://…/analytics.js'
    // s.async = true
    // document.head.appendChild(s)
  })

  onConsent('marketing', () => {
    // marketingové skripty
  })
})
