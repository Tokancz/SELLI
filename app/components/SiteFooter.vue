<script setup lang="ts">
/** Patička s povinnými údaji o firmě (GDPR, obchodní rejstřík) a trvalým odkazem na nastavení cookies. */
const config = useRuntimeConfig()
const { openSettings } = useCookieConsent()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner container container--wide">
      <div class="site-footer__cols">
        <div class="site-footer__col site-footer__col--brand">
          <img src="/img/logo-selli-bila.svg" alt="SELLI" width="118" height="40" class="site-footer__logo" />
          <b class="site-footer__strong">{{ SITE.company }}</b>
          <span>{{ SITE.slogan }}</span>
          <span class="site-footer__soft">{{ SITE.claim }}</span>
        </div>

        <div class="site-footer__col">
          <h2 class="site-footer__label">Údaje o firmě</h2>
          <span>Sídlo: {{ SITE.street }}, {{ SITE.city }}</span>
          <span>IČO: {{ SITE.ico }}, DIČ: {{ SITE.dic }}</span>
          <span>{{ SITE.register }}</span>
          <span>Jednatel: {{ SITE.director }}</span>
        </div>

        <div class="site-footer__col site-footer__col--links">
          <h2 class="site-footer__label">Kontakt</h2>
          <a v-for="phone in SITE.phones" :key="phone.href" :href="phone.href" class="tabular">{{ phone.label }}</a>
          <a :href="`mailto:${SITE.email}`">{{ SITE.email }}</a>
        </div>

        <div class="site-footer__col site-footer__col--links">
          <h2 class="site-footer__label">Právní informace</h2>
          <NuxtLink :to="LEGAL_NAV.privacy">Ochrana osobních údajů</NuxtLink>
          <NuxtLink :to="LEGAL_NAV.terms">Obchodní a storno podmínky</NuxtLink>
          <NuxtLink :to="LEGAL_NAV.cookies">Zásady cookies</NuxtLink>
          <button v-if="config.public.cookieConsent" type="button" class="site-footer__link-btn" @click="openSettings">
            Nastavení cookies
          </button>
        </div>
      </div>

      <div class="site-footer__bottom">
        <span>© {{ SITE.founded }}–{{ year }} {{ SITE.company }}</span>
        <NuxtLink to="/admin">Administrace</NuxtLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--color-night);
  color: var(--color-on-night-strong);
  font: 400 1rem/1.625rem var(--font-sans);
}

.site-footer__inner {
  padding-top: 56px;
  padding-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.site-footer__cols {
  display: flex;
  flex-wrap: wrap;
  gap: 32px 48px;
}

.site-footer__col {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.site-footer__col--brand {
  flex-basis: 260px;
  gap: 8px;
}

.site-footer__col--links {
  flex-basis: 200px;
  gap: 0;
}

.site-footer__logo {
  align-self: flex-start;
  height: 40px;
  width: auto;
  margin-bottom: 8px;
}

.site-footer__strong {
  color: var(--color-white);
}

.site-footer__soft {
  color: var(--color-on-night);
}

.site-footer__label {
  font: 700 0.875rem/1.375rem var(--font-sans);
  color: var(--color-on-night-label);
}

.site-footer__col--links a,
.site-footer__link-btn {
  align-self: flex-start;
  padding: 9px 0;
  color: var(--color-white);
  font-weight: 600;
}

.site-footer__col--links a:hover,
.site-footer__link-btn:hover {
  color: var(--color-on-night);
}

.site-footer__link-btn {
  border: 0;
  background: none;
  text-decoration: underline;
  cursor: pointer;
  text-align: left;
}

.site-footer__bottom {
  border-top: 1px solid var(--color-night-line);
  padding-top: 20px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  color: var(--color-on-night);
  font-size: 0.9375rem;
}

.site-footer__bottom a {
  color: var(--color-on-night);
}
</style>
