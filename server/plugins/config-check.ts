/**
 * Kontrola nastavení při startu v produkci. Chybějící heslo session = nefunkční přihlášení do administrace,
 * chybějící SMTP = zákazníkům nepřijdou potvrzení rezervací. Raději to říct hned v logu.
 */
export default defineNitroPlugin(() => {
  if (import.meta.dev) return
  const config = useRuntimeConfig()
  const problems: string[] = []
  const warnings: string[] = []

  const sessionPassword = (config.session as { password?: string } | undefined)?.password ?? process.env.NUXT_SESSION_PASSWORD ?? ''
  if (sessionPassword.length < 32) problems.push('NUXT_SESSION_PASSWORD chybí nebo má méně než 32 znaků (přihlášení do administrace nebude fungovat).')

  const siteUrl = config.public.siteUrl
  if (!siteUrl.startsWith('https://')) problems.push(`NUXT_PUBLIC_SITE_URL je „${siteUrl}“, má být https adresa webu (odkazy v e-mailech, sitemap).`)

  if (!config.mail.host) warnings.push('NUXT_MAIL_HOST není nastavený – e-maily se neodesílají, jen vypisují do logu.')

  for (const p of problems) console.error(`[konfigurace] CHYBA: ${p}`)
  for (const w of warnings) console.warn(`[konfigurace] Upozornění: ${w}`)
  if (!problems.length) console.info(`[konfigurace] OK, web běží pro ${siteUrl}`)
})
