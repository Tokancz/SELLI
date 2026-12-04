<script setup lang="ts">
/** Hlavička obsahové stránky: drobečky, jediný <h1> a perex. Bílý pás s linkou dole. */
defineProps<{ title: string; lead?: string; crumb?: string }>()
</script>

<template>
  <section class="page-header">
    <div class="container container--wide page-header__inner">
      <Breadcrumbs :items="[{ label: 'Úvod', to: '/' }, { label: crumb ?? title }]" />
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="lead" class="lead measure">{{ lead }}</p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-header {
  background: var(--color-white);
  border-bottom: 1px solid var(--color-line);
}

.page-header__inner {
  padding-top: 32px;
  padding-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header__title {
  font: 700 2rem/2.5rem var(--font-serif);
}

@media (min-width: 768px) {
  .page-header__inner {
    padding-top: 48px;
    padding-bottom: 40px;
    gap: 24px;
  }

  .page-header__title {
    font: 700 3rem/3.5rem var(--font-serif);
  }
}
</style>
