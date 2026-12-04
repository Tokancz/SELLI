<script setup lang="ts">
/**
 * Statický náhled mapy s odkazem do Mapy.com. Žádný vložený iframe (nastavoval by cookies bez souhlasu).
 * Skutečný výřez mapy lze uložit jako public/img/mapa.png (stažený jednou, hostovaný u nás)
 * a předat přes prop `image`.
 */
defineProps<{ image?: string }>()
</script>

<template>
  <a :href="SITE.mapUrl" class="map" target="_blank" rel="noopener">
    <div class="map__canvas" :style="image ? { backgroundImage: `url(${image})` } : undefined">
      <svg v-if="!image" width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" fill="#A8281D" stroke="#fff" stroke-width="1.2" />
        <circle cx="12" cy="10" r="2.6" fill="#fff" />
      </svg>
    </div>
    <div class="map__bar">
      <span>{{ SITE.street }}, {{ SITE.city }}</span>
      <b class="map__open">Otevřít v mapě <span aria-hidden="true">↗</span><span class="sr-only">(nové okno)</span></b>
    </div>
  </a>
</template>

<style scoped>
.map {
  display: block;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  overflow: hidden;
  text-decoration: none;
  color: var(--color-ink);
}

.map__canvas {
  height: 220px;
  background-color: var(--color-primary-soft);
  background-image:
    repeating-linear-gradient(0deg, transparent 0 39px, #c4d8e7 39px 40px),
    repeating-linear-gradient(90deg, transparent 0 39px, #c4d8e7 39px 40px);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map__bar {
  background: var(--color-white);
  padding: 14px 18px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 12px;
}

.map__open {
  color: var(--color-primary);
}

.map:hover .map__open {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

@media (min-width: 768px) {
  .map__canvas {
    height: 260px;
  }
}
</style>
