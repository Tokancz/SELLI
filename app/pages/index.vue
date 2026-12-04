<script setup lang="ts">
useSeoMeta({
  description:
    'Kurzy a webináře k programu ÚČTO v malých skupinách, vedení účetnictví, daňové evidence a mezd a poradenství. SELLI s.r.o., Žatec, od roku 1993.',
})

const { data: events } = await useFetch('/api/events', { default: () => [] })
const { data: services } = await useFetch('/api/services', { default: () => [] })

const upcoming = computed(() => events.value.slice(0, 4))
const years = yearsSinceFounded()

const SERVICE_LINKS: Record<string, { to: string; icon: 'screen' | 'ledger' | 'chat'; link: string }> = {
  vzdelavani: { to: '/akce', icon: 'screen', link: 'Kurzy a webináře' },
  'ucetni-sluzby': { to: '/ucetni-sluzby', icon: 'ledger', link: 'Účetní služby' },
  poradenstvi: { to: '/poradenstvi', icon: 'chat', link: 'Poradenství' },
}
</script>

<template>
  <div>
    <section class="hero-wrap">
      <div class="container hero">
        <div class="hero__text">
          <h1 class="hero__title">Podpoříme Váš profesní růst</h1>
          <p class="lead measure">
            Učíme účetní program ÚČTO v malých skupinách kolem dvanácti lidí, online i u nás v Žatci. Vedeme účetnictví,
            daňovou evidenci a mzdy a poradíme s pracovním právem.
          </p>
        </div>
        <div class="hero__actions">
          <BaseButton href="#terminy" size="lg" block>Nejbližší termíny</BaseButton>
          <BaseButton to="/individualni-kurz" variant="secondary" size="lg" block class="hero__secondary">
            Poptat kurz ÚČTO na míru
          </BaseButton>
          <span class="hero__call">
            nebo volejte <a :href="PRIMARY_PHONE.href" class="tabular">{{ PRIMARY_PHONE.label }}</a>
          </span>
        </div>
      </div>

      <div id="terminy" class="container upcoming">
        <template v-if="upcoming.length">
          <div class="upcoming__head">
            <h2 class="upcoming__title">Nejbližší termíny</h2>
            <span class="upcoming__note">Webináře probíhají online, stačí počítač s programem ÚČTO.</span>
          </div>
          <EventList :events="upcoming" />
          <NuxtLink to="/akce" class="upcoming__all">Všechny termíny ({{ events.length }})</NuxtLink>
        </template>
        <EmptyState
          v-else
          title="Momentálně nejsou vypsané žádné termíny"
          text="Napište nám o individuální kurz. Termín i témata domluvíme podle vás."
          action-label="Poptat individuální kurz"
          action-to="/individualni-kurz"
        />
      </div>
    </section>

    <section v-if="services.length" class="section">
      <div class="container section__inner">
        <h2 class="section__title">S čím vám pomůžeme</h2>
        <div class="services">
          <div v-for="service in services" :key="service.key" class="service">
            <IconLedger v-if="SERVICE_LINKS[service.key]?.icon === 'ledger'" :size="28" class="service__icon" />
            <IconChat v-else-if="SERVICE_LINKS[service.key]?.icon === 'chat'" :size="28" class="service__icon" />
            <IconScreen v-else :size="28" class="service__icon" />
            <h3 class="service__title">{{ service.title }}</h3>
            <p class="service__text">{{ service.description }}</p>
            <NuxtLink v-if="SERVICE_LINKS[service.key]" :to="SERVICE_LINKS[service.key]!.to" class="service__link">
              {{ SERVICE_LINKS[service.key]!.link }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--white">
      <div class="container section__inner">
        <h2 class="section__title">{{ years }} let učíme a účtujeme v Žatci</h2>
        <p class="measure about__text">
          Firmu SELLI jsme založili v roce {{ SITE.founded }}. Všechny kurzy a webináře vede {{ SITE.lecturer }}, jednatel
          firmy. Účetnictví sám vede, takže ví, co je na něm v praxi opravdu těžké.
        </p>
        <NuxtLink to="/o-nas" class="about__link">O nás</NuxtLink>
      </div>
    </section>

    <section class="callout">
      <div class="container callout__inner">
        <div class="callout__text">
          <h2 class="callout__title">Nevíte, který kurz vybrat?</h2>
          <p>Zavolejte nám. Poradíme, co se vám vyplatí, nebo domluvíme individuální termín.</p>
        </div>
        <div class="callout__actions">
          <a v-for="phone in SITE.phones" :key="phone.href" :href="phone.href" class="callout__phone tabular">
            {{ phone.label }}
            <IconPhone :size="22" class="callout__phone-icon" />
          </a>
          <NuxtLink to="/kontakt" class="callout__link">Adresa, mapa a kontaktní formulář</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-wrap {
  background: var(--color-white);
}

.hero {
  padding-top: 36px;
  padding-bottom: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 24px 64px;
  align-items: flex-end;
}

.hero__text {
  flex: 1 1 560px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hero__title {
  font: 600 2.375rem/2.75rem var(--font-serif); /* mobil 38/44 */
  letter-spacing: -0.01em;
  max-width: 13ch;
}

.hero__actions {
  flex: 1 1 340px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 6px;
}

.hero__secondary,
.hero__call {
  display: none;
}

.hero__call {
  font-size: 1.0625rem;
  color: var(--color-muted);
  text-align: center;
}

.hero__call a {
  font-weight: 600;
}

.upcoming {
  padding-top: 24px;
  padding-bottom: 36px;
  display: flex;
  flex-direction: column;
}

.upcoming__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px 24px;
  padding-bottom: 14px;
  border-bottom: 2px solid var(--color-ink);
}

.upcoming__title {
  font: 600 1.5rem/2rem var(--font-serif);
}

.upcoming__note {
  display: none;
  font-size: 1.0625rem;
  color: var(--color-muted);
}

.upcoming__all {
  font-weight: 600;
  padding: 18px 0 0;
  align-self: flex-start;
}

.section {
  padding-block: var(--space-section);
}

.section--white {
  background: var(--color-white);
  border-top: 1px solid var(--color-line);
}

.section__inner {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section__title {
  font: 600 1.75rem/2.25rem var(--font-serif); /* mobil 28/36 */
}

.services {
  display: grid;
  grid-template-columns: 1fr;
  border-top: 1px solid var(--color-line-strong);
}

.service {
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-bottom: 1px solid var(--color-line);
}

.service__icon {
  color: var(--color-primary);
}

.service__title {
  font: var(--text-h3);
}

.service__text,
.about__text {
  color: var(--color-ink-soft);
}

.service__link,
.about__link {
  font-weight: 600;
  align-self: flex-start;
  padding-block: 6px;
}

.callout {
  background: var(--color-primary);
  color: var(--color-white);
}

.callout__inner {
  padding-block: 40px;
  display: flex;
  flex-wrap: wrap;
  gap: 24px 64px;
  align-items: center;
}

.callout__text {
  flex: 1 1 460px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: var(--color-on-primary-soft);
}

.callout__title {
  font: 600 1.75rem/2.25rem var(--font-serif);
  color: var(--color-white);
}

.callout__actions {
  flex: 1 1 420px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.callout__phone {
  min-height: 60px;
  padding: 14px 22px;
  border-radius: var(--radius-button);
  background: var(--color-white);
  color: var(--color-ink);
  text-decoration: none;
  font: 600 1.375rem/1.75rem var(--font-serif);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.callout__phone:hover {
  background: var(--color-primary-soft);
  color: var(--color-ink);
}

.callout__phone-icon {
  color: var(--color-primary);
}

.callout__link {
  color: var(--color-white);
  font-weight: 600;
  padding: 6px 0;
  text-align: center;
}

.callout__link:hover {
  color: var(--color-on-primary-soft);
}

@media (min-width: 768px) {
  .hero {
    padding-top: 72px;
    padding-bottom: 24px;
    gap: 40px 64px;
  }

  .hero__text {
    gap: 24px;
  }

  .hero__title {
    font: var(--text-display);
  }

  .hero__secondary {
    display: flex;
  }

  .hero__call {
    display: block;
  }

  .upcoming {
    padding-top: 40px;
    padding-bottom: 80px;
  }

  .upcoming__title {
    font: 600 1.75rem/2.25rem var(--font-serif);
  }

  .upcoming__note {
    display: inline;
  }

  .section__inner {
    gap: 32px;
  }

  .section--white .section__inner {
    gap: 16px;
  }

  .section__title,
  .callout__title {
    font: var(--text-h2);
  }

  .services {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .service {
    padding: 28px 32px 0 0;
    border-bottom: 0;
  }

  .service + .service {
    padding-left: 32px;
    border-left: 1px solid var(--color-line);
  }

  .callout__inner {
    padding-block: 64px;
  }

  .callout__phone {
    font-size: 1.5rem;
  }

  .callout__link {
    text-align: left;
  }
}

@media (min-width: 1024px) {
  .services {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .service:last-child {
    padding-right: 0;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .service:nth-child(odd) {
    padding-left: 0;
    border-left: 0;
  }
}
</style>
