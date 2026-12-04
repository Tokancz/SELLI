<script setup lang="ts">
useHead({ title: 'Obchodní a storno podmínky' })
useSeoMeta({ description: 'Obchodní a storno podmínky pro kurzy a webináře SELLI s.r.o.' })
</script>

<template>
  <div>
    <PageHeader
      title="Obchodní a storno podmínky"
      lead="Podmínky pro rezervaci kurzů a webinářů, platbu a zrušení účasti."
    />
    <div class="container container--wide legal">
      <LegalDraftNotice />
      <div class="prose">
        <h2>1. Kdo jsme</h2>
        <p>
          Kurzy a webináře pořádá {{ SITE.company }}, {{ SITE.street }}, {{ SITE.city }}, IČO {{ SITE.ico }}, DIČ
          {{ SITE.dic }}, {{ SITE.register.charAt(0).toLowerCase() + SITE.register.slice(1) }}.
        </p>

        <h2>2. Rezervace</h2>
        <p>
          Rezervaci odešlete formulářem u vybraného termínu. Smlouva vzniká, když rezervaci potvrdíme e-mailem. Počet míst
          je omezený, rozhoduje pořadí přijatých rezervací.
        </p>

        <h2>3. Cena a platba</h2>
        <p>
          Cena je uvedena u každého termínu [DOPLNIT: včetně / bez DPH]. Po potvrzení rezervace vám pošleme fakturu,
          kterou uhradíte převodem do data splatnosti. Neplatíte nic předem při odeslání formuláře.
        </p>

        <h2>4. Zrušení účasti (storno)</h2>
        <ul>
          <li>Zrušení více než [DOPLNIT] dní před začátkem: bez poplatku.</li>
          <li>Zrušení [DOPLNIT] až [DOPLNIT] dní před začátkem: storno poplatek [DOPLNIT] % ceny.</li>
          <li>Zrušení později nebo neúčast: [DOPLNIT].</li>
          <li>Místo sebe můžete bez poplatku poslat náhradníka. Stačí nám dát vědět.</li>
        </ul>
        <p>
          Účast zrušíte e-mailem na <a :href="`mailto:${SITE.email}`">{{ SITE.email }}</a> nebo telefonicky na
          {{ PRIMARY_PHONE.label }}.
        </p>

        <h2>5. Zrušení nebo změna akce z naší strany</h2>
        <p>
          Pokud akci zrušíme nebo přesuneme, dáme vám vědět co nejdříve. Nabídneme náhradní termín, nebo vám vrátíme
          zaplacenou cenu v plné výši.
        </p>

        <h2>6. Webináře</h2>
        <p>
          Odkaz pro připojení pošleme e-mailem před začátkem. Potřebujete počítač s internetem a u praktických webinářů
          nainstalovaný program ÚČTO. Za technické potíže na vaší straně neodpovídáme.
        </p>

        <h2>7. Spotřebitelé</h2>
        <p>
          [DOPLNIT po konzultaci s právníkem: právo spotřebitele odstoupit od smlouvy uzavřené na dálku do 14 dnů a jeho
          případné výjimky u akcí na pevně daný termín.]
        </p>
        <p>
          Spor se spotřebitelem lze řešit mimosoudně. Příslušným subjektem je Česká obchodní inspekce,
          <a href="https://adr.coi.cz" target="_blank" rel="noopener">adr.coi.cz</a>.
        </p>

        <h2>8. Osobní údaje</h2>
        <p>
          Jak zpracováváme osobní údaje, popisují <NuxtLink :to="LEGAL_NAV.privacy">zásady ochrany osobních údajů</NuxtLink>.
        </p>
        <p class="legal-note">Platné od [DOPLNIT datum].</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.legal {
  padding-top: 32px;
  padding-bottom: 96px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
</style>
