<script setup lang="ts">
import { EVENT_TYPES } from '#shared/types/event'

const route = useRoute()
const { data, error } = await useFetch(`/api/reservations/${String(route.params.token)}`)
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Rezervace nenalezena', fatal: true })
}
const r = computed(() => data.value!)
const e = computed(() => r.value.event)
const isInterest = computed(() => r.value.kind === 'zajem')

useHead({ title: () => (isInterest.value ? 'Zájem přijat' : 'Rezervace přijata') })
// Stránka obsahuje osobní údaje – nesmí do vyhledávačů ani do cache
useSeoMeta({ robots: 'noindex, nofollow' })

const steps = computed(() =>
  isInterest.value
    ? ['Jakmile vypíšeme další termín, ozveme se vám e-mailem nebo telefonem.', 'Pak se sami rozhodnete, jestli si místo zarezervujete.']
    : [
        'Rezervaci zkontrolujeme a potvrdíme e-mailem.',
        'Pošleme vám fakturu se splatností.',
        e.value.place === null
          ? 'Před začátkem dostanete odkaz pro připojení k webináři.'
          : 'Před začátkem vám pošleme pokyny, jak k nám trefit.',
      ],
)
</script>

<template>
  <div class="container done">
    <div class="done__head">
      <span class="done__icon"><IconCheck :size="34" :stroke-width="2.6" /></span>
      <h1 class="done__title">{{ isInterest ? 'Zájem jsme zapsali' : 'Rezervace přijata' }}</h1>
      <p class="lead">
        Děkujeme. Shrnutí jsme poslali na <b>{{ r.email }}</b>. Pokud e-mail do pár minut nedorazí, podívejte se do
        složky Hromadné nebo Spam.
      </p>
    </div>

    <section class="recap" aria-labelledby="recap-title">
      <div class="recap__head">
        <h2 id="recap-title" class="recap__title">{{ e.title }}</h2>
        <TypeLabel :type="e.type" />
      </div>
      <dl class="recap__list">
        <template v-if="e.start">
          <dt>Termín</dt>
          <dd class="tabular">{{ formatDateTimeLong(e.start, e.end) }}</dd>
        </template>
        <dt>Místo</dt>
        <dd>{{ e.place ?? 'Online' }}</dd>
        <template v-if="!isInterest">
          <dt>Počet osob</dt>
          <dd>{{ r.persons }}</dd>
          <dt>Cena</dt>
          <dd class="tabular">
            {{ formatPrice(e.priceCzk) }}<template v-if="e.priceCzk">{{ r.persons > 1 ? ' za osobu' : '' }}, platba fakturou</template>
          </dd>
        </template>
        <dt>{{ isInterest ? 'Číslo' : 'Číslo rezervace' }}</dt>
        <dd class="tabular">{{ r.number }}</dd>
      </dl>
      <span class="sr-only">Typ akce: {{ EVENT_TYPES[e.type].label }}</span>
    </section>

    <section class="next" aria-labelledby="next-title">
      <h2 id="next-title" class="next__title">Co bude dál</h2>
      <ol class="next__steps">
        <li v-for="(step, i) in steps" :key="i">
          <span class="next__num" aria-hidden="true">{{ i + 1 }}</span>
          <span>{{ step }}</span>
        </li>
      </ol>
    </section>

    <div class="done__actions">
      <BaseButton to="/akce">Další termíny</BaseButton>
      <NuxtLink to="/" class="done__back">Zpět na úvod</NuxtLink>
    </div>

    <p class="muted done__note">
      Potřebujete něco změnit nebo zrušit? Volejte <a :href="PRIMARY_PHONE.href">{{ PRIMARY_PHONE.label }}</a> a řiďte
      se <NuxtLink :to="LEGAL_NAV.terms">storno podmínkami</NuxtLink>.
    </p>
  </div>
</template>

<style scoped>
.done {
  max-width: 760px;
  padding-top: 40px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.done__head {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
}

.done__icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--color-green-soft);
  color: var(--color-green);
  display: flex;
  align-items: center;
  justify-content: center;
}

.done__title {
  font: 700 2rem/2.5rem var(--font-serif);
}

.recap {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  overflow: hidden;
}

.recap__head {
  padding: 20px 24px;
  border-bottom: 1px solid var(--color-line);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.recap__title {
  font: 600 1.375rem/1.875rem var(--font-serif);
}

.recap__list {
  padding: 8px 24px 16px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 2px 16px;
}

.recap__list dt {
  color: var(--color-muted);
  padding-top: 8px;
}

.recap__list dd {
  font-weight: 600;
}

.next {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.next__title {
  font: 600 1.625rem/2.125rem var(--font-serif);
}

.next__steps {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.next__steps li {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.next__num {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-white);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.done__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.done__back {
  font-weight: 600;
  padding: 14px 8px;
}

.done__note {
  font: var(--text-small);
}

@media (min-width: 768px) {
  .done {
    padding-top: 72px;
    padding-bottom: 96px;
  }

  .done__title {
    font: 700 2.75rem/3.25rem var(--font-serif);
  }

  .recap__list {
    grid-template-columns: 200px 1fr;
    gap: 10px 16px;
  }

  .recap__list dt {
    padding-top: 0;
  }
}
</style>
