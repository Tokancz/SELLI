<script setup lang="ts">
/** Obsazenost: pruh + „8 / 12“ */
const props = defineProps<{ taken: number; capacity: number }>()
const pct = computed(() => (props.capacity ? Math.min(100, Math.round((props.taken / props.capacity) * 100)) : 0))
</script>

<template>
  <div class="occ">
    <div class="occ__bar" aria-hidden="true">
      <div class="occ__fill" :class="{ 'is-full': taken >= capacity }" :style="{ width: `${pct}%` }" />
    </div>
    <span class="occ__text">{{ taken }} / {{ capacity }}<span class="sr-only"> míst obsazeno</span></span>
  </div>
</template>

<style scoped>
.occ {
  display: flex;
  align-items: center;
  gap: 10px;
}

.occ__bar {
  width: 96px;
  height: 8px;
  border-radius: 4px;
  background: var(--color-neutral-soft);
  overflow: hidden;
  flex: none;
}

.occ__fill {
  height: 8px;
  background: var(--color-primary);
}

.occ__fill.is-full {
  background: var(--color-error);
}

.occ__text {
  white-space: nowrap;
}
</style>
