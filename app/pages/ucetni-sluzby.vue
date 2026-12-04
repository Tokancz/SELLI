<script setup lang="ts">
useHead({ title: 'Účetní služby' })
useSeoMeta({
  description:
    'Vedení účetnictví, daňové evidence a mezd pro živnostníky a malé a střední firmy. Žatec a celá ČR, cena dle domluvy, úvodní konzultace zdarma.',
})
</script>

<template>
  <div>
    <PageHeader
      title="Vedení účetnictví a daňové evidence"
      crumb="Účetní služby"
      lead="Pro živnostníky a malé a střední firmy. Účetnictví vám povedeme spolehlivě a srozumitelně, ať se můžete věnovat své práci."
    />
    <div class="container container--wide split">
      <div class="prose">
        <h2>Co pro vás uděláme</h2>
        <ul>
          <li>Vedení účetnictví pro s.r.o. a další firmy</li>
          <li>Vedení daňové evidence pro OSVČ</li>
          <li>Mzdy a personalistika</li>
          <li>Přiznání k DPH, kontrolní a souhrnná hlášení</li>
          <li>Daňová přiznání a roční uzávěrka</li>
        </ul>

        <h2>Jak pracujeme</h2>
        <p>
          Účetnictví vedeme v moderním online systému ABRA FlexiBee, daňovou evidenci v programu ÚČTO. Doklady nám
          můžete předávat osobně v Žatci i elektronicky, takže pracujeme pro klienty z celé republiky.
        </p>
        <p>
          <strong>Cena je dle domluvy</strong> a podle rozsahu práce. Žádné skryté poplatky. Úvodní konzultaci
          poskytujeme zdarma.
        </p>

        <h2>Chcete raději účetnictví zvládat sami?</h2>
        <p>
          Naučíme vás to. Podívejte se na <NuxtLink to="/akce">kurzy a webináře k programu ÚČTO</NuxtLink>, nebo si
          domluvte <NuxtLink to="/individualni-kurz">individuální kurz</NuxtLink>.
        </p>
      </div>
      <InquiryForm
        kind="ucetni-sluzby"
        class="split__form"
        title="Nezávazná poptávka"
        intro="Napište, o jakou firmu jde a co potřebujete. Ozveme se s nabídkou."
        submit-label="Odeslat poptávku"
        with-company
      />
    </div>
  </div>
</template>

<style scoped>
.split {
  padding-top: 32px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: flex-start;
}

.split .prose {
  flex: 1 1 420px;
}

.split__form {
  flex: 1 1 440px;
  min-width: 0;
}

.split .prose h2:first-child {
  margin-top: 0;
}

@media (min-width: 768px) {
  .split {
    padding-top: 48px;
    padding-bottom: 96px;
  }
}
</style>
