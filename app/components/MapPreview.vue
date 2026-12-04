<script setup lang="ts">
/**
 * Statická mapa s odkazem do Mapy.com. Žádný vložený iframe (Google/Mapy by nastavovaly cookies bez souhlasu).
 * Obrázek public/img/mapa.webp je výřez z OpenStreetMap stažený jednou a hostovaný u nás, adresa je přesně uprostřed.
 * Licence ODbL vyžaduje uvést „© OpenStreetMap“ s odkazem – je v rohu mapy.
 */
withDefaults(defineProps<{ image?: string }>(), { image: '/img/mapa.webp' })
</script>

<template>
  <div class="map">
    <a :href="SITE.mapUrl" class="map__link" target="_blank" rel="noopener">
      <div class="map__canvas">
        <img :src="image" alt="" width="1024" height="512" loading="lazy" decoding="async" class="map__img" />
        <svg class="map__pin" width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" fill="#A8281D" stroke="#fff" stroke-width="1.2" />
          <circle cx="12" cy="10" r="2.6" fill="#fff" />
        </svg>
      </div>
      <div class="map__bar">
        <span>{{ SITE.street }}, {{ SITE.city }}</span>
        <b class="map__open">Otevřít v mapě <span aria-hidden="true">↗</span><span class="sr-only">(nové okno)</span></b>
      </div>
    </a>
    <a href="https://www.openstreetmap.org/copyright" class="map__credit" target="_blank" rel="noopener">© OpenStreetMap</a>
  </div>
</template>

<style scoped>
.map {
  position: relative;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  overflow: hidden;
}

.map__link {
  display: block;
  text-decoration: none;
  color: var(--color-ink);
}

.map__canvas {
  position: relative;
  height: 220px;
  background: var(--color-primary-soft);
}

.map__img {
  width: 100%;
  height: 100%;
  /* 1:1 bez zmenšení (čitelné názvy ulic), oříznuto kolem středu = adresy */
  object-fit: none;
  object-position: center;
  /* mírně utlumené barvy, ať mapa nepřebíjí obsah stránky */
  filter: saturate(0.7);
}

/* Hrot špendlíku míří přesně na střed mapy (= adresa) */
.map__pin {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -92%);
  filter: drop-shadow(0 2px 3px rgba(15, 34, 51, 0.35));
}

.map__bar {
  background: var(--color-white);
  border-top: 1px solid var(--color-line);
  padding: 14px 18px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 12px;
}

.map__open {
  color: var(--color-primary);
}

.map__link:hover .map__open {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.map__credit {
  position: absolute;
  top: 0;
  right: 0;
  padding: 2px 8px;
  border-bottom-left-radius: var(--radius-field);
  background: rgba(255, 255, 255, 0.85);
  color: var(--color-ink-soft);
  font-size: 0.75rem;
  line-height: 1.25rem;
}

@media (min-width: 768px) {
  .map__canvas {
    height: 260px;
  }
}
</style>
