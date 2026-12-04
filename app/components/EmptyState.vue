<script setup lang="ts">
/** Prázdný stav: silná linka nahoře, tenká dole, nadpis v Literatě a jedna akce. */
import type { RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    title: string
    text: string
    actionLabel?: string
    actionTo?: RouteLocationRaw
    headingLevel?: 'h2' | 'h3'
  }>(),
  { headingLevel: 'h2' },
)
</script>

<template>
  <div class="empty-state">
    <component :is="headingLevel" class="empty-state__title">{{ title }}</component>
    <p class="empty-state__text">{{ text }}</p>
    <NuxtLink v-if="actionLabel && actionTo" :to="actionTo" class="empty-state__action">{{ actionLabel }}</NuxtLink>
  </div>
</template>

<style scoped>
.empty-state {
  border-top: 2px solid var(--color-ink);
  border-bottom: 1px solid var(--color-line);
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state__title {
  font: 600 1.25rem/1.75rem var(--font-serif);
}

.empty-state__text {
  font: var(--text-small);
  color: var(--color-muted);
}

.empty-state__action {
  font-weight: 600;
  align-self: flex-start;
  padding-block: 10px;
}
</style>
