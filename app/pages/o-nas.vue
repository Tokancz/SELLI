<script setup lang="ts">
const years = yearsSinceFounded()
useHead({ title: 'O nás' })
useSeoMeta({
  description: `SELLI s.r.o. z Žatce: ${years} let vzdělávání dospělých a účetních služeb. Kurzy vede Ing. Ernest Illés.`,
})
</script>

<template>
  <div>
    <PageHeader
      title="Učíme a účtujeme od roku 1993"
      crumb="O nás"
      :lead="`Už ${years} let se v Žatci věnujeme vzdělávání dospělých a účetnictví. Co učíme, to sami děláme každý den.`"
    />
    <div class="container container--wide about">
      <div class="prose">
        <h2>Co děláme</h2>
        <ul>
          <li>Vedeme účetnictví a daňovou evidenci</li>
          <li>Učíme práci s účetními programy, hlavně s programem ÚČTO</li>
          <li>Pořádáme veřejné kurzy a webináře</li>
          <li>Školíme zaměstnance firem přímo u nich</li>
          <li>Připravujeme rekvalifikační kurzy pro nezaměstnané i pracující</li>
        </ul>

        <h2>Jak učíme</h2>
        <p>
          Kurzy jsou buď <strong>otevřené</strong>, kam se může přihlásit kdokoli, nebo <strong>uzavřené</strong> pro
          jednu firmu či skupinu. Skupiny mají kolem dvanácti lidí, aby se každý stihl zeptat a vše si hned vyzkoušel.
        </p>

        <h2>Kdo za tím stojí</h2>
        <p>
          Všechny kurzy a webináře vede <strong>{{ SITE.lecturer }}</strong>, jednatel firmy. Účetnictví sám vede, takže
          ví, co je na něm v praxi opravdu těžké, a umí to vysvětlit bez zbytečných odborných výrazů.
        </p>
      </div>

      <aside class="facts" aria-label="SELLI v číslech">
        <div class="facts__item">
          <b class="facts__num tabular">{{ SITE.founded }}</b>
          <span>rok založení</span>
        </div>
        <div class="facts__item">
          <b class="facts__num tabular">{{ years }}</b>
          <span>let zkušeností</span>
        </div>
        <div class="facts__item">
          <b class="facts__num tabular">~12</b>
          <span>lidí ve skupině</span>
        </div>
        <div class="facts__cta">
          <BaseButton to="/akce" block>Nejbližší termíny</BaseButton>
          <BaseButton to="/kontakt" variant="secondary" block>Kontakt</BaseButton>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.about {
  padding-top: 32px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: flex-start;
}

.about .prose {
  flex: 999 1 520px;
}

.about .prose h2:first-child {
  margin-top: 0;
}

.facts {
  flex: 1 1 300px;
  background: var(--color-white);
  border-top: 2px solid var(--color-ink);
  border-bottom: 1px solid var(--color-line);
  padding: 8px 24px 24px;
  display: flex;
  flex-direction: column;
}

.facts__item {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--color-line);
  color: var(--color-muted);
}

.facts__num {
  font: var(--text-date);
  color: var(--color-ink);
  min-width: 3.2ch;
}

.facts__cta {
  padding-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (min-width: 768px) {
  .about {
    padding-top: 48px;
    padding-bottom: 96px;
  }
}
</style>
