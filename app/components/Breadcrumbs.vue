<script setup lang="ts">
/** Drobečková navigace. Poslední položka je aktuální stránka (bez odkazu). */
defineProps<{ items: Array<{ label: string; to?: string }> }>()
</script>

<template>
  <nav aria-label="Drobečková navigace" class="breadcrumbs">
    <ol>
      <li v-for="(item, i) in items" :key="i">
        <NuxtLink v-if="item.to" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumbs ol {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  font: var(--text-small);
  color: var(--color-muted);
}

.breadcrumbs li + li::before {
  content: '/';
  padding-inline: 6px;
}
</style>
