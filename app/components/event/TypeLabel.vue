<script setup lang="ts">
/** Typ akce jako barevné slovo (žádná pilulka, žádné verzálky). */
import { EVENT_TYPES, type EventType } from '#shared/types/event'

defineProps<{ type: EventType }>()
</script>

<template>
  <span class="type-label" :class="`type-label--${type}`">{{ EVENT_TYPES[type].label }}</span>
</template>

<style scoped>
.type-label {
  font: var(--text-label);
  color: var(--color-primary);
}

.type-label--prezencni {
  color: var(--color-green);
}

.type-label--individualni {
  color: var(--color-warning);
}
</style>
