<script setup lang="ts">
/** Přepínací filtry: button s aria-pressed, počet v závorce. */
export interface FilterOption {
  value: string
  label: string
  count: number
}

defineProps<{ options: FilterOption[]; label: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div role="group" :aria-label="label" class="chips">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="chip"
      :class="{ 'is-active': model === option.value }"
      :aria-pressed="model === option.value ? 'true' : 'false'"
      @click="model = option.value"
    >
      {{ option.label }} <span class="chip__count">({{ option.count }})</span>
    </button>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  min-height: 44px;
  padding: 10px 18px;
  border: 2px solid var(--color-line);
  border-radius: var(--radius-pill);
  background: var(--color-white);
  color: var(--color-ink);
  font: 600 1.0625rem/1.25rem var(--font-sans);
  cursor: pointer;
  transition:
    background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease;
}

.chip:hover {
  border-color: var(--color-line-strong);
}

.chip.is-active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.chip__count {
  font-weight: 400;
  opacity: 0.85;
}
</style>
