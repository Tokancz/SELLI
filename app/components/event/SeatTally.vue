<script setup lang="ts">
/**
 * Kapacita jako čtverečky: plné = obsazené (při obsazení červené), obrys = volné.
 * Je jen dekorativní (aria-hidden), text s počtem míst je vždy vedle.
 * Nad 24 míst se místo čtverečků zobrazí pruh.
 */
const props = withDefaults(
  defineProps<{
    capacity: number
    taken: number
    size?: 'md' | 'lg'
    /** pořadí řádku v seznamu – zpoždění animace o 80 ms na řádek */
    index?: number
  }>(),
  { size: 'md', index: 0 },
)

const reveal = inject(TALLY_REVEAL, null)
const pending = computed(() => reveal !== null && !reveal.revealed.value)

const full = computed(() => props.taken >= props.capacity)
const takenCount = computed(() => Math.min(props.taken, props.capacity))
const useBar = computed(() => props.capacity > 24)
const percent = computed(() => Math.round((takenCount.value / props.capacity) * 100))

// 40 ms na čtvereček, max. 600 ms na řádek
const step = computed(() => (takenCount.value > 0 ? Math.min(40, 600 / takenCount.value) : 0))
function delay(i: number) {
  return `${props.index * 80 + i * step.value}ms`
}
</script>

<template>
  <div class="tally" :class="[`tally--${size}`, { 'is-full': full, 'is-pending': pending }]" aria-hidden="true">
    <div v-if="useBar" class="tally__bar">
      <div class="tally__bar-fill" :style="{ width: `${percent}%`, transitionDelay: delay(0) }" />
    </div>
    <template v-else>
      <span
        v-for="i in capacity"
        :key="i"
        class="tally__seat"
        :class="{ 'is-taken': i <= takenCount }"
        :style="i <= takenCount ? { transitionDelay: delay(i - 1) } : undefined"
      />
    </template>
  </div>
</template>

<style scoped>
.tally {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
}

.tally__seat {
  width: 12px;
  height: 16px;
  border-radius: 2px;
  border: 1.5px solid var(--color-green);
  transition:
    background-color 120ms var(--ease-out),
    border-color 120ms var(--ease-out);
}

.tally--lg .tally__seat {
  width: 14px;
  height: 18px;
}

.tally__seat.is-taken {
  background: var(--color-ink);
  border-color: var(--color-ink);
}

.tally.is-full .tally__seat.is-taken {
  background: var(--color-error);
  border-color: var(--color-error);
}

.tally__bar {
  width: 100%;
  max-width: 200px;
  height: 10px;
  border-radius: 5px;
  background: var(--color-neutral-soft);
  border: 1.5px solid var(--color-green);
  overflow: hidden;
}

.tally__bar-fill {
  height: 100%;
  background: var(--color-ink);
  transition: width 600ms var(--ease-out);
}

.tally.is-full .tally__bar-fill {
  background: var(--color-error);
}

</style>

<style>
/* Nescopovaný blok: selektor závisí na třídě .js na <html> */
/* Před „zapsáním“: jen když běží JS (třída .js na <html>), bez JS je vše hned vyplněné */
.js .tally.is-pending .tally__seat.is-taken {
  background: transparent;
  border-color: var(--color-line-strong);
}

.js .tally.is-pending .tally__bar-fill {
  width: 0 !important;
}

@media (prefers-reduced-motion: reduce) {
  .js .tally.is-pending .tally__seat.is-taken {
    background: var(--color-ink);
    border-color: var(--color-ink);
  }
}
</style>
