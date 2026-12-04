<script setup lang="ts">
/**
 * Zelená fajfka potvrzení (rezervace přijata, zpráva odeslána).
 * Reakce na akci uživatele: kroužek se objeví a fajfka se „dopíše“ tahem (anime.js, ~0,5 s).
 * Bez JS nebo s omezeným pohybem je hned celá. Dekorativní – význam nese nadpis vedle.
 */
const props = withDefaults(defineProps<{ size?: number }>(), { size: 64 })

const root = ref<HTMLElement | null>(null)
const path = ref<SVGPathElement | null>(null)
const ready = ref(false)

onMounted(async () => {
  const motion = isMotionReduced() ? null : await loadDraw()
  if (!motion || !root.value || !path.value) {
    ready.value = true
    return
  }
  const { animate, createDrawable, cleanInlineStyles, easeOut } = motion
  const line = createDrawable(path.value)
  ready.value = true
  animate(root.value, { scale: [0.6, 1], opacity: [0, 1], duration: 200, ease: easeOut, onComplete: cleanInlineStyles })
  animate(line, { draw: ['0 0', '0 1'], duration: 320, delay: 140, ease: easeOut })
})
</script>

<template>
  <span ref="root" class="success-mark" :class="{ 'is-ready': ready }" :style="{ width: `${props.size}px`, height: `${props.size}px` }" aria-hidden="true">
    <svg :width="Math.round(props.size * 0.53)" :height="Math.round(props.size * 0.53)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path ref="path" d="M5 12l5 5L20 7" />
    </svg>
  </span>
</template>

<style scoped>
.success-mark {
  flex: none;
  border-radius: 50%;
  background: var(--color-green-soft);
  color: var(--color-green);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>

<style>
/* Do spuštění animace fajfku schováme (jen s JS a bez omezeného pohybu), ať po načtení stránky neproblikne */
@media (prefers-reduced-motion: no-preference) {
  .js .success-mark:not(.is-ready) {
    opacity: 0;
  }
}
</style>
