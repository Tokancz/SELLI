<script setup lang="ts">
/**
 * Kapacita jako čtverečky: plné = obsazené (při obsazení červené), obrys = volné.
 * Je jen dekorativní (aria-hidden), text s počtem míst je vždy vedle.
 * Nad 24 míst se místo čtverečků zobrazí pruh.
 *
 * Ve výpisu termínů se obsazená místa při prvním zobrazení „zapíšou“ (anime.js):
 * 40 ms na čtvereček, max. 600 ms na řádek, řádky s odstupem 80 ms, ease-out.
 * Bez JS, s omezeným pohybem nebo když se anime.js nenačte, je vše hned v konečném stavu.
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
/** Zapsáno = konečný stav. Mimo výpis termínů (detail akce) hned. */
const written = ref(reveal === null)

const full = computed(() => props.taken >= props.capacity)
const takenCount = computed(() => Math.min(props.taken, props.capacity))
const useBar = computed(() => props.capacity > 24)
const percent = computed(() => Math.round((takenCount.value / props.capacity) * 100))

const root = ref<HTMLElement | null>(null)

async function write() {
  if (written.value) return
  const el = root.value
  const anime = el && !isMotionReduced() && takenCount.value > 0 ? await loadAnime() : null
  if (!anime || !el) {
    written.value = true
    return
  }
  const { animate, stagger, cleanInlineStyles, easeOut } = anime
  const color = cssToken(full.value ? '--color-error' : '--color-ink')
  const start = props.index * 80

  const finish = (animation: Parameters<typeof cleanInlineStyles>[0]) => {
    written.value = true
    nextTick(() => cleanInlineStyles(animation))
  }

  if (useBar.value) {
    animate(el.querySelector('.tally__bar-fill')!, {
      scaleX: [0, 1],
      duration: 600,
      delay: start,
      ease: easeOut,
      onComplete: finish,
    })
  } else {
    animate(el.querySelectorAll('.tally__seat.is-taken'), {
      backgroundColor: color,
      borderColor: color,
      // čtvereček při vyplnění lehce „dosedne“, jako když se místo zapíše
      scale: [0.8, 1],
      duration: 160,
      delay: stagger(Math.min(40, 600 / takenCount.value), { start }),
      ease: easeOut,
      onComplete: finish,
    })
  }
}

watch(
  () => reveal?.revealed.value,
  (revealed) => {
    if (revealed) write()
  },
)
onMounted(() => {
  if (reveal?.revealed.value) write()
})
</script>

<template>
  <div ref="root" class="tally" :class="[`tally--${size}`, { 'is-full': full, 'is-pending': !written }]" aria-hidden="true">
    <div v-if="useBar" class="tally__bar">
      <div class="tally__bar-fill" :style="{ width: `${percent}%` }" />
    </div>
    <template v-else>
      <span v-for="i in capacity" :key="i" class="tally__seat" :class="{ 'is-taken': i <= takenCount }" />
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
  transform-origin: left center;
  background: var(--color-ink);
}

.tally.is-full .tally__bar-fill {
  background: var(--color-error);
}

</style>

<style>
/* Nescopovaný blok: selektor závisí na třídě .js na <html>.
 * Stav „před zapsáním“ jen když běží JS a uživatel nemá omezený pohyb – jinak je vše hned vyplněné.
 * Inline styly z anime.js tyto třídy během animace přebijí (proto tu není !important). */
@media (prefers-reduced-motion: no-preference) {
  .js .tally.is-pending .tally__seat.is-taken {
    background: transparent;
    border-color: var(--color-line-strong);
    /* stejná výchozí velikost jako začátek animace, ať čtverečky na startu necuknou */
    transform: scale(0.8);
  }

  .js .tally.is-pending .tally__bar-fill {
    transform: scaleX(0);
  }
}
</style>
