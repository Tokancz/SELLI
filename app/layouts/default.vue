<script setup lang="ts">
/**
 * Veřejný layout: kořen je flex sloupec s min-height 100vh,
 * patička má margin-top: auto, takže je vždy na konci stránky.
 */
</script>

<template>
  <div class="page">
    <a href="#obsah" class="skip-link">Přeskočit na obsah</a>
    <SiteHeader />
    <main id="obsah" tabindex="-1" class="page__main">
      <slot />
    </main>
    <SiteFooter class="page__footer" />
    <CookieConsent />
    <ToastHost />
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page__main {
  display: flex;
  flex-direction: column;
}

.page__main:focus {
  outline: none;
}

.page__footer {
  margin-top: auto;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 12px;
  z-index: 60;
  background: var(--color-white);
  color: var(--color-ink);
  padding: 12px 18px;
  border-radius: var(--radius-button);
  border: 2px solid var(--color-ink);
  font-weight: 600;
}

.skip-link:focus {
  left: 16px;
}
</style>
