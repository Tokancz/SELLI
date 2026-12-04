<script setup lang="ts">
import { EVENT_TYPES, freeSeats } from '#shared/types/event'

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useFetch(() => `/api/events/${slug.value}`)
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Akce nenalezena', fatal: true })
}

const detail = computed(() => data.value!)
const event = computed(() => detail.value.event)
const availability = computed(() => detail.value.availability)
const isGone = computed(() => availability.value === 'past' || availability.value === 'cancelled')
const full = computed(() => availability.value === 'full')
const free = computed(() => freeSeats(event.value))
const start = computed(() => event.value.start!)

const placeLong = computed(() => (event.value.place === null ? 'Online, odkaz pošleme e-mailem' : event.value.place))
const typeWord = computed(() => (event.value.type === 'webinar' ? 'webinář' : 'kurz'))

useHead({ title: () => event.value.title })

/** „Rezervovat“ v kartě: plynule k formuláři a kurzor do prvního pole (bez animace při omezeném pohybu). */
function goToForm(e: MouseEvent) {
  const form = document.getElementById('rezervace')
  if (!form) return
  e.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(history.state, '', '#rezervace')
  form.querySelector<HTMLElement>('input, select, textarea')?.focus({ preventScroll: true })
}
useSeoMeta({
  description: () => event.value.perex || `${EVENT_TYPES[event.value.type].label} ${event.value.title}`,
  robots: () => (isGone.value ? 'noindex' : undefined),
})

// Strukturovaná data pro vyhledávače (schema.org Event)
const config = useRuntimeConfig()
useHead({
  script: () =>
    isGone.value
      ? []
      : [
          {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Event',
              name: event.value.title,
              description: event.value.perex,
              startDate: event.value.start,
              endDate: event.value.end,
              eventAttendanceMode:
                event.value.place === null
                  ? 'https://schema.org/OnlineEventAttendanceMode'
                  : 'https://schema.org/OfflineEventAttendanceMode',
              eventStatus: 'https://schema.org/EventScheduled',
              location:
                event.value.place === null
                  ? { '@type': 'VirtualLocation', url: `${config.public.siteUrl}/akce/${event.value.slug}` }
                  : { '@type': 'Place', name: event.value.place, address: `${SITE.street}, ${SITE.city}` },
              organizer: { '@type': 'Organization', name: SITE.company, url: config.public.siteUrl },
              performer: { '@type': 'Person', name: event.value.lecturer },
              ...(event.value.priceCzk !== null && {
                offers: {
                  '@type': 'Offer',
                  price: event.value.priceCzk,
                  priceCurrency: 'CZK',
                  availability: full.value ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
                },
              }),
            }),
          },
        ],
})
</script>

<template>
  <!-- Proběhlá nebo zrušená akce na starém odkazu -->
  <div v-if="isGone" class="container gone">
    <Breadcrumbs :items="[{ label: 'Úvod', to: '/' }, { label: 'Kurzy a webináře', to: '/akce' }, { label: event.title }]" />
    <h1 class="gone__title">
      {{ availability === 'cancelled' ? 'Tato akce byla zrušena' : 'Tato akce už proběhla' }}
    </h1>
    <p class="lead measure">
      <template v-if="event.start">{{ event.title }}, {{ formatDateTimeLong(event.start, event.end) }}.</template>
      Podívejte se na aktuální termíny, nebo nám zavolejte a domluvíme individuální kurz.
    </p>
    <div class="gone__actions">
      <BaseButton to="/akce">Aktuální termíny</BaseButton>
      <BaseButton :href="PRIMARY_PHONE.href" variant="secondary">Volat {{ PRIMARY_PHONE.label }}</BaseButton>
    </div>
  </div>

  <div v-else class="container container--wide detail">
    <Breadcrumbs
      class="detail__crumbs"
      :items="[{ label: 'Úvod', to: '/' }, { label: 'Kurzy a webináře', to: '/akce' }, { label: event.title }]"
    />

    <div class="detail__grid">
      <article class="detail__main">
        <div class="detail__head">
          <TypeLabel :type="event.type" class="detail__type" />
          <h1 class="detail__title">{{ event.title }}</h1>
          <p v-if="event.perex" class="lead">{{ event.perex }}</p>
        </div>

        <dl class="facts">
          <div class="facts__item">
            <dt>Datum a čas</dt>
            <dd class="tabular">{{ formatDateTimeShort(start, event.end) }}</dd>
          </div>
          <div v-if="formatDuration(start, event.end)" class="facts__item">
            <dt>Délka</dt>
            <dd>{{ formatDuration(start, event.end) }}</dd>
          </div>
          <div class="facts__item">
            <dt>Místo</dt>
            <dd>{{ placeLong }}</dd>
          </div>
          <div class="facts__item">
            <dt>Lektor</dt>
            <dd>{{ event.lecturer }}</dd>
          </div>
          <div class="facts__item facts__item--mobile">
            <dt>Cena</dt>
            <dd class="tabular">
              {{ formatPrice(event.priceCzk) }}<template v-if="event.priceCzk"> / os.</template>
            </dd>
          </div>
        </dl>

        <section v-if="event.program.length" class="detail__section">
          <h2 class="detail__h2">Program a témata</h2>
          <ol class="detail__program">
            <li v-for="(item, i) in event.program" :key="i">{{ item }}</li>
          </ol>
        </section>

        <section v-if="event.audience" class="detail__section">
          <h2 class="detail__h2">Pro koho je {{ typeWord }}</h2>
          <p class="detail__text">{{ event.audience }}</p>
        </section>
      </article>

      <aside class="summary" aria-label="Cena a volná místa">
        <div class="summary__price-row">
          <span class="muted">{{ event.priceCzk === null ? 'Cena' : 'Cena za osobu' }}</span>
          <b class="summary__price tabular">{{ formatPrice(event.priceCzk) }}</b>
        </div>
        <span class="legal-note summary__note">Platí se fakturou po potvrzení rezervace.</span>
        <div class="summary__seats">
          <b :class="full ? 'is-full' : free <= 3 ? 'is-low' : 'is-free'">
            {{ full ? `Obsazeno, ${event.capacity} z ${event.capacity} míst` : formatSeats(free, event.capacity) }}
          </b>
          <SeatTally :capacity="event.capacity" :taken="event.taken" size="lg" />
        </div>
        <BaseButton href="#rezervace" size="lg" block @click="goToForm">{{ full ? 'Zájem o další termín' : 'Rezervovat' }}</BaseButton>
        <span class="legal-note summary__call">
          Dotaz? Volejte <a :href="PRIMARY_PHONE.href">{{ PRIMARY_PHONE.label }}</a>
        </span>
      </aside>

      <section id="rezervace" class="booking">
        <ReservationForm :event="event" :full="full" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.gone {
  padding-block: 40px 88px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.gone__title {
  font: var(--text-h1);
}

.gone__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.detail {
  padding-top: 24px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.detail__grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.detail__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.detail__head {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail__type {
  font-size: 1.0625rem;
}

.detail__title {
  font: 700 1.875rem/2.375rem var(--font-serif); /* mobil 30/38 */
}

.facts {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1px;
  background: var(--color-line);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  overflow: hidden;
}

.facts__item {
  background: var(--color-white);
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.facts__item dt {
  color: var(--color-muted);
}

.facts__item dd {
  font-weight: 700;
  text-align: right;
}

.detail__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail__h2 {
  font: 600 1.5rem/2rem var(--font-serif);
}

.detail__program {
  padding-left: 24px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail__text {
  color: var(--color-ink-soft);
  max-width: var(--measure);
}

.summary {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary__price-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}

.summary__price {
  font: 600 1.625rem/2rem var(--font-serif);
  white-space: nowrap;
}

.summary__note {
  margin-top: -10px;
}

.summary__seats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.is-free {
  color: var(--color-green);
}

.is-low {
  color: var(--color-warning);
}

.is-full {
  color: var(--color-error);
}

.summary__call {
  text-align: center;
}

.booking {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel-lg);
  padding: 32px 20px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  scroll-margin-top: 16px;
}

@media (min-width: 768px) {
  .detail {
    padding-top: 40px;
    padding-bottom: 88px;
  }

  .detail__title {
    font: 700 2.75rem/3.25rem var(--font-serif); /* 44/52 */
  }

  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .facts__item {
    padding: 18px 20px;
    flex-direction: column;
    justify-content: flex-start;
    gap: 0;
  }

  .facts__item dt {
    font-size: 0.9375rem;
  }

  .facts__item dd {
    text-align: left;
  }

  .facts__item--mobile {
    display: none;
  }

  .detail__h2 {
    font: 600 1.75rem/2.25rem var(--font-serif);
  }

  .summary {
    padding: 28px;
  }

  .booking {
    padding: 40px;
    gap: 24px;
  }
}

/* Desktop: popis a formulář vlevo, karta s cenou vpravo jede při posouvání s obsahem */
@media (min-width: 1024px) {
  .detail__grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 360px;
    gap: 40px 48px;
    align-items: start;
  }

  .detail__main {
    grid-column: 1;
    grid-row: 1;
  }

  .booking {
    grid-column: 1;
    grid-row: 2;
  }

  .summary {
    grid-column: 2;
    grid-row: 1 / span 2;
    position: sticky;
    top: 24px;
  }
}

@media (min-width: 1200px) {
  .facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
