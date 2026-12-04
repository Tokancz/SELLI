<script setup lang="ts">
const config = useRuntimeConfig()
const { openSettings } = useCookieConsent()
useHead({ title: 'Zásady cookies' })
useSeoMeta({ description: 'Jaké cookies web selli.cz používá a jak změnit své nastavení.' })
</script>

<template>
  <div>
    <PageHeader title="Zásady cookies" lead="Cookies jsou malé soubory, které si web ukládá ve vašem prohlížeči." />
    <div class="container container--wide legal">
      <LegalDraftNotice />
      <div class="prose">
        <h2>Jaké cookies používáme</h2>
        <p>
          Web používá jen <strong>nezbytné cookies</strong>, bez kterých by nefungoval. K nim souhlas nepotřebujeme.
          Analytické ani marketingové cookies zatím nepoužíváme. Pokud je v budoucnu zavedeme, načtou se až po vašem
          souhlasu.
        </p>
        <div class="table-wrap">
          <table class="cookie-table">
            <thead>
              <tr>
                <th scope="col">Název</th>
                <th scope="col">Účel</th>
                <th scope="col">Typ</th>
                <th scope="col">Platnost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>selli_consent</code></td>
                <td>Uloží vaši volbu z cookie lišty, aby se lišta neukazovala znovu.</td>
                <td>Nezbytná</td>
                <td>12 měsíců</td>
              </tr>
              <tr>
                <td><code>nuxt-session</code></td>
                <td>Přihlášení do administrace. Návštěvníkům webu se nenastavuje.</td>
                <td>Nezbytná</td>
                <td>Do odhlášení, nejdéle 12 hodin</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Mapa a písma</h2>
        <p>
          Mapa na stránce Kontakt je jen obrázek s odkazem do Mapy.com, žádné cookies třetích stran nenastavuje. Písma
          načítáme z našeho serveru, ne ze služeb Googlu.
        </p>

        <h2>Jak nastavení změnit</h2>
        <p>
          Svou volbu můžete kdykoli změnit<template v-if="config.public.cookieConsent">
            v <button type="button" class="inline-btn" @click="openSettings">nastavení cookies</button></template
          >. Cookies můžete také smazat nebo zablokovat v nastavení svého prohlížeče.
        </p>
        <p class="legal-note">Platné od [DOPLNIT datum].</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.legal {
  padding-top: 32px;
  padding-bottom: 96px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.table-wrap {
  overflow-x: auto;
}

.cookie-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  background: var(--color-white);
  font: var(--text-small);
  color: var(--color-ink);
}

.cookie-table th,
.cookie-table td {
  text-align: left;
  vertical-align: top;
  padding: 10px 12px;
  border-bottom: 1px solid var(--color-line);
}

.cookie-table th {
  font-weight: 700;
  color: var(--color-muted);
  border-bottom-color: var(--color-line-strong);
}

.inline-btn {
  border: 0;
  background: none;
  padding: 0;
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
  font: inherit;
}
</style>
