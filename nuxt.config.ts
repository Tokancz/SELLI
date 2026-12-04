// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },

  modules: ['nuxt-auth-utils'],

  // Komponenty se jmenují podle souboru (EventRow, SeatTally…), jen ikony mají předponu Icon.
  components: [
    { path: '~/components/icon', prefix: 'Icon' },
    { path: '~/components', pathPrefix: false, ignore: ['icon/**'] },
  ],

  css: [
    // Písma hostujeme sami: Google Fonts z CDN by předávaly IP návštěvníků Googlu (GDPR).
    '@fontsource-variable/literata/opsz.css',
    '@fontsource/source-sans-3/400.css',
    '@fontsource/source-sans-3/600.css',
    '@fontsource/source-sans-3/700.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'cs' },
      title: 'SELLI – Podpoříme Váš profesní růst',
      titleTemplate: '%s',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1369A2' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/img/logo-selli.svg' }],
      // Třída .js hned při načtení: animace (SeatTally) se připraví jen tam, kde poběží JavaScript.
      script: [{ innerHTML: "document.documentElement.classList.add('js')", tagPosition: 'head' }],
    },
  },

  runtimeConfig: {
    // Přihlášení do administrace (nuxt-auth-utils): šifrovaná cookie nuxt-session, platí 12 hodin.
    // Heslo k šifrování v NUXT_SESSION_PASSWORD (min. 32 znaků).
    session: {
      name: 'nuxt-session',
      password: '',
      maxAge: 60 * 60 * 12,
      cookie: { sameSite: 'lax' },
    },
    // Server-only. Přepíše se proměnnými NUXT_*, viz .env.example
    dbPath: '.data/selli.sqlite',
    mail: {
      host: '',
      port: 587,
      secure: false,
      user: '',
      pass: '',
      from: 'SELLI s.r.o. <firma@selli.cz>',
      // kam chodí upozornění na nové rezervace a zprávy z kontaktního formuláře
      notify: 'firma@selli.cz',
    },
    public: {
      siteUrl: 'http://localhost:3000',
      // Zda web používá i jiné než nezbytné cookies. Když false, cookie lišta se nezobrazí
      // (viz handoff, sekce Legislativa). Analytika se načte jen po souhlasu.
      cookieConsent: true,
    },
  },

  // Staré adresy z Webnode → nové stránky (301, aby fungovaly záložky, odkazy z Googlu i ze starých e-mailů)
  routeRules: Object.fromEntries(
    Object.entries({
      '/kurzy-ucto': '/akce',
      '/webinar': '/akce',
      '/sluzby': '/akce',
      '/seminare2': '/akce',
      '/kurzy-seminare-prednasky': '/akce',
      '/prezencni-kurzy': '/akce',
      '/firemni-vzdelavani': '/individualni-kurz',
      '/rekvalifikace': '/o-nas',
      '/nasi-lide': '/o-nas',
      '/ucetnictvi': '/ucetni-sluzby',
      '/l/program-vedeni-danove-evidence': '/ucetni-sluzby',
    }).flatMap(([from, to]) => [
      [from, { redirect: { to, statusCode: 301 } }],
      [`${from}/**`, { redirect: { to, statusCode: 301 } }],
    ]),
  ),

  typescript: {
    strict: true,
  },

  nitro: {
    experimental: {
      tasks: true,
    },
  },
})
