<script setup lang="ts">
/**
 * Řádek termínu – hlavní prvek webu (účetní kniha: datum | obsah | kapacita | cena a tlačítko).
 * Pod 768 px se zalomí: datum + název nahoře, kapacita a tlačítko pod nimi.
 */
import { freeSeats, type CourseEvent } from '#shared/types/event'

const props = withDefaults(defineProps<{ event: CourseEvent; index?: number; headingLevel?: 'h2' | 'h3' }>(), {
  index: 0,
  headingLevel: 'h3',
})

const free = computed(() => freeSeats(props.event))
const full = computed(() => free.value === 0)
const low = computed(() => !full.value && free.value <= 3)
const start = computed(() => props.event.start!)
const detailUrl = computed(() => `/akce/${props.event.slug}`)
const meta = computed(() =>
  [
    `${pragueParts(start.value).weekday} ${formatTimeRange(start.value, props.event.end)}`,
    formatDuration(start.value, props.event.end),
    formatPlace(props.event.place),
  ]
    .filter(Boolean)
    .join(', '),
)
</script>

<template>
  <article class="event-row">
    <div class="event-row__date tabular">
      <span class="event-row__day">{{ pragueParts(start).day }}.</span>
      <span class="event-row__month">{{ monthGenitive(start) }}</span>
    </div>

    <div class="event-row__body">
      <TypeLabel :type="event.type" />
      <component :is="headingLevel" class="event-row__title">
        <NuxtLink :to="detailUrl">{{ event.title }}</NuxtLink>
      </component>
      <span class="event-row__meta">{{ meta }}</span>
    </div>

    <div class="event-row__seats">
      <SeatTally :capacity="event.capacity" :taken="event.taken" :index="index" />
      <span class="event-row__seats-text" :class="{ 'is-full': full, 'is-low': low }">
        {{ formatSeats(free, event.capacity) }}
      </span>
    </div>

    <div class="event-row__action">
      <span class="event-row__price tabular">{{ formatPrice(event.priceCzk) }}</span>
      <BaseButton
        :to="`${detailUrl}#rezervace`"
        :variant="full ? 'secondary' : 'primary'"
        size="sm"
        class="event-row__cta"
        :aria-label="`${full ? 'Zájem o další termín' : 'Rezervovat'}: ${event.title}`"
      >
        {{ full ? 'Zájem o další termín' : 'Rezervovat' }}
      </BaseButton>
    </div>
  </article>
</template>

<style scoped>
.event-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  width: 100%;
  background: var(--color-white);
  border-bottom: 1px solid var(--color-line);
  padding: 20px 8px 20px 0;
}

.event-row__date {
  flex: none;
  width: 92px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding-right: 20px;
  border-right: 3px double var(--color-line-strong);
}

.event-row__day {
  font: var(--text-date);
}

.event-row__month {
  font: 400 1rem/1.375rem var(--font-sans);
  color: var(--color-muted);
}

.event-row__body {
  flex: 1 1 220px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.event-row__title {
  font: var(--text-h3-row);
}

.event-row__title a {
  color: var(--color-ink);
  text-decoration: none;
}

.event-row__title a:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.event-row__meta {
  font: var(--text-small);
  color: var(--color-muted);
}

.event-row__seats {
  flex: 0 1 200px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.event-row__seats-text {
  font: var(--text-label);
  color: var(--color-green);
}

.event-row__seats-text.is-low {
  color: var(--color-warning);
}

.event-row__seats-text.is-full {
  color: var(--color-error);
}

.event-row__action {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-left: auto;
}

.event-row__price {
  font-weight: 700;
  white-space: nowrap;
}

.event-row__cta {
  min-height: 48px;
  padding: 10px 18px;
  font-size: 1.0625rem;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .event-row {
    padding-right: 0;
    gap: 16px 20px;
  }

  .event-row__date {
    width: 72px;
    padding-right: 14px;
  }

  .event-row__body {
    flex-basis: 180px;
  }

  .event-row__seats {
    flex: 1 1 100%;
  }

  .event-row__action {
    flex: 1 1 100%;
    justify-content: space-between;
    margin-left: 0;
  }
}

@media (min-width: 1024px) {
  .event-row {
    flex-wrap: nowrap;
    gap: 24px;
  }

  .event-row__seats {
    flex: 0 0 180px;
  }

  /* Cena nad tlačítkem, ať zbude místo pro název */
  .event-row__action {
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
  }
}
</style>
