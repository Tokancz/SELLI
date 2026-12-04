<script setup lang="ts">
useHead({ title: 'Kontakt' })
useSeoMeta({
  description: `SELLI s.r.o., ${SITE.street}, ${SITE.city}. Telefon ${SITE.phones.map((p) => p.label).join(', ')}, e-mail ${SITE.email}. Úvodní konzultace zdarma.`,
})
</script>

<template>
  <div>
    <PageHeader
      title="Kontakt"
      lead="Nejrychleji nás zastihnete po telefonu. Na e-maily a zprávy z formuláře odpovíme co nejdříve. Úvodní konzultaci poskytujeme zdarma."
    />
    <div class="container container--wide contact">
      <div class="contact__info">
        <div class="cards">
          <a v-for="phone in SITE.phones" :key="phone.href" :href="phone.href" class="card">
            <span class="card__label">Telefon</span>
            <b class="card__value tabular">{{ phone.label }}</b>
          </a>
          <a :href="`mailto:${SITE.email}`" class="card">
            <span class="card__label">E-mail</span>
            <b class="card__value card__value--sm">{{ SITE.email }}</b>
          </a>
          <div class="card card--static">
            <span class="card__label">Adresa</span>
            <b class="card__value card__value--sm card__value--ink">{{ SITE.street }}<br />{{ SITE.city }}</b>
          </div>
        </div>
        <p class="muted hours"><b>Úřední hodiny:</b> {{ SITE.officeHours }}</p>
        <MapPreview />
        <p class="legal-note">
          {{ SITE.company }}, IČO: {{ SITE.ico }}, DIČ: {{ SITE.dic }}, jednatel: {{ SITE.director }}
        </p>
      </div>
      <InquiryForm kind="kontakt" class="contact__form" />
    </div>
  </div>
</template>

<style scoped>
.contact {
  padding-top: 32px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: flex-start;
}

.contact__info,
.contact__form {
  flex: 1 1 440px;
  min-width: 0;
}

.contact__info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.card {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-button);
  padding: 20px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

a.card:hover {
  border-color: var(--color-line-strong);
}

.card__label {
  font: var(--text-small);
  color: var(--color-muted);
}

.card__value {
  font: 600 1.375rem/1.75rem var(--font-serif);
  color: var(--color-primary);
  overflow-wrap: anywhere;
}

.card__value--sm {
  font-size: 1.25rem;
}

.card__value--ink {
  color: var(--color-ink);
}

.hours {
  font: var(--text-small);
}

@media (min-width: 768px) {
  .contact {
    padding-top: 48px;
    padding-bottom: 96px;
  }
}
</style>
