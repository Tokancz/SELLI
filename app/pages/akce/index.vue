<script setup lang="ts">
import { EVENT_TYPES, type EventType } from '#shared/types/event'
import type { ComponentPublicInstance } from 'vue'
import type { FilterOption } from '~/components/FilterChips.vue'

useHead({ title: 'Kurzy a webináře' })
useSeoMeta({
  description: 'Všechny vypsané termíny webinářů a kurzů k programu ÚČTO. Skupiny kolem 12 lidí, rezervace online.',
})

const route = useRoute()
const router = useRouter()
const { data: events } = await useFetch('/api/events', { default: () => [] })

// Filtr je v URL (?typ=webinar), takže jde sdílet odkaz
const requested = computed(() => (typeof route.query.typ === 'string' ? route.query.typ : 'all'))

const options = computed<FilterOption[]>(() => {
  const counts = (Object.keys(EVENT_TYPES) as EventType[]).map((type) => ({
    value: type,
    label: EVENT_TYPES[type].filter,
    count: events.value.filter((e) => e.type === type).length,
  }))
  // Kategorie s 0 termíny se nezobrazují
  return [{ value: 'all', label: 'Vše', count: events.value.length }, ...counts.filter((o) => o.count > 0)]
})

// Když je vybraný filtr prázdný, vrátí se na Vše
const filter = computed({
  get: () => (options.value.some((o) => o.value === requested.value && o.count > 0) ? requested.value : 'all'),
  set: (value: string) => {
    router.replace({ query: { ...route.query, typ: value === 'all' ? undefined : value } })
  },
})

const shown = computed(() =>
  filter.value === 'all' ? events.value : events.value.filter((e) => e.type === filter.value),
)

/*
 * Po kliknutí na filtr se řádky plynule přeskládají (anime.js createLayout): zůstávající se posunou,
 * nové se objeví. Reakce na akci uživatele, 200 ms; s omezeným pohybem se seznam jen přepne.
 */
const list = ref<ComponentPublicInstance | null>(null)
type Layout = { record: () => unknown; animate: (params?: Record<string, unknown>) => unknown }
let layout: Layout | null = null

onMounted(async () => {
  if (isMotionReduced()) return
  const motion = await loadLayout()
  const el = (list.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>('.event-list__rows')
  if (!motion || !el) return
  const { createLayout, easeOut } = motion
  layout = createLayout(el, { children: '.event-row', duration: 200, ease: easeOut }) as unknown as Layout
})

watch(filter, () => layout?.record(), { flush: 'pre' })
watch(
  filter,
  () =>
    layout?.animate({
      enterFrom: { opacity: 0, y: 8 },
      leaveTo: { opacity: 0 },
    }),
  { flush: 'post' },
)

const resultText = computed(() => {
  const n = shown.value.length
  if (n === 0) return ''
  return `${n} ${plural(n, 'vypsaný termín', 'vypsané termíny', 'vypsaných termínů')}`
})
</script>

<template>
  <div>
    <section class="page-head">
      <div class="container container--wide page-head__inner">
        <Breadcrumbs :items="[{ label: 'Úvod', to: '/' }, { label: 'Kurzy a webináře' }]" />
        <h1 class="page-head__title">Kurzy a webináře</h1>
        <p class="lead measure">
          Všechny vypsané termíny na jednom místě. Skupiny mají kolem 12 lidí, proto se vyplatí rezervovat včas.
        </p>
        <FilterChips v-if="events.length" v-model="filter" :options="options" label="Filtrovat podle typu" />
      </div>
    </section>

    <section>
      <div class="container container--wide listing">
        <div class="listing__main">
          <h2 class="sr-only">Vypsané termíny</h2>
          <p class="listing__count" aria-live="polite">{{ resultText }}</p>
          <EventList v-if="shown.length" ref="list" :events="shown" bordered />
          <EmptyState
            v-else
            title="Momentálně nejsou vypsané žádné termíny"
            text="Napište nám o individuální kurz. Termín i témata domluvíme podle vás."
            action-label="Poptat individuální kurz"
            action-to="/individualni-kurz"
            heading-level="h3"
          />
        </div>

        <aside class="custom" aria-labelledby="na-miru">
          <h2 id="na-miru" class="custom__title">Kurz ÚČTO na míru</h2>
          <p class="custom__text">
            Nehodí se vám žádný termín? Připravíme kurz jen pro vás nebo vaši firmu. Vyberete si místo, termín i témata.
          </p>
          <BaseButton to="/individualni-kurz" block>Poptat kurz na míru</BaseButton>
          <a :href="PRIMARY_PHONE.href" class="custom__call">nebo volejte {{ PRIMARY_PHONE.label }}</a>
        </aside>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head {
  background: var(--color-white);
  border-bottom: 1px solid var(--color-line);
}

.page-head__inner {
  padding-top: 32px;
  padding-bottom: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-head__title {
  font: 700 2rem/2.5rem var(--font-serif);
}

.listing {
  padding-top: 32px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: flex-start;
}

.listing__main {
  flex: 999 1 600px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.listing__count {
  font: var(--text-small);
  color: var(--color-muted);
  min-height: 1.5rem;
}

.custom {
  flex: 1 1 300px;
  background: var(--color-white);
  border-top: 2px solid var(--color-ink);
  border-bottom: 1px solid var(--color-line);
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.custom__title {
  font: var(--text-h3);
}

.custom__text {
  color: var(--color-ink-soft);
  font-size: 1.0625rem;
  line-height: 1.625rem;
}

.custom__call {
  font-weight: 600;
  text-align: center;
  padding: 10px 6px;
}

@media (min-width: 768px) {
  .page-head__inner {
    padding-top: 48px;
    padding-bottom: 32px;
    gap: 24px;
  }

  .page-head__title {
    font: 700 3rem/3.5rem var(--font-serif);
  }

  .listing {
    padding-top: 48px;
    padding-bottom: 88px;
  }
}
</style>
