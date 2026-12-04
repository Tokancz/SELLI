<script setup lang="ts">
useHead({ title: 'Individuální kurz ÚČTO' })
useSeoMeta({
  description:
    'Individuální kurz programu ÚČTO na míru: online, v Žatci nebo přímo u vás ve firmě. Termín i témata podle vás.',
})
</script>

<template>
  <div>
    <PageHeader
      title="Individuální kurz ÚČTO"
      crumb="Individuální kurz"
      lead="Kurz jen pro vás nebo vaši firmu. Vyberete si místo, termín i témata, a probereme přesně to, co ve své práci potřebujete."
    />
    <div class="container container--wide course">
      <div class="course__text">
        <section class="block">
          <h2 class="block__title">Jak to probíhá</h2>
          <ol class="steps">
            <li><b>Napíšete nám</b>, co potřebujete a kdy se vám to hodí. Formulář zabere pár minut.</li>
            <li><b>Ozveme se</b> s návrhem termínu a ceny. Úvodní konzultace je zdarma.</li>
            <li><b>Kurz vede {{ SITE.lecturer }}</b> online, u nás v učebně v Žatci, nebo přímo u vás.</li>
          </ol>
        </section>
        <section class="block">
          <h2 class="block__title">Pro koho je</h2>
          <p class="muted-text">
            Pro účetní, OSVČ, asistentky i celé týmy, které s programem ÚČTO začínají, nebo chtějí pracovat rychleji
            a jistěji. Hodí se i tehdy, když vám nesedí žádný z vypsaných
            <NuxtLink to="/akce">termínů kurzů a webinářů</NuxtLink>.
          </p>
        </section>
        <section class="block">
          <h2 class="block__title">Rychlá konzultace</h2>
          <p class="muted-text">
            Potřebujete jen vyřešit jednu konkrétní věc v ÚČTO? Často stačí patnáct minut přes internet. Zavolejte
            <a :href="PRIMARY_PHONE.href">{{ PRIMARY_PHONE.label }}</a>.
          </p>
        </section>
      </div>
      <InquiryForm
        kind="individualni-kurz"
        class="course__form"
        title="Poptat individuální kurz"
        intro="Nezávazně. Ozveme se s návrhem termínu a ceny."
        submit-label="Odeslat poptávku"
      />
    </div>
  </div>
</template>

<style scoped>
.course {
  padding-top: 32px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: flex-start;
}

.course__text {
  flex: 1 1 360px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.course__form {
  flex: 1.4 1 520px;
  min-width: 0;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.block__title {
  font: var(--text-h3);
}

.steps {
  padding-left: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--color-ink-soft);
}

.steps b {
  color: var(--color-ink);
}

.muted-text {
  color: var(--color-ink-soft);
}

@media (min-width: 768px) {
  .course {
    padding-top: 48px;
    padding-bottom: 96px;
  }
}
</style>
