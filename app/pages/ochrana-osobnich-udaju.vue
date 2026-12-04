<script setup lang="ts">
useHead({ title: 'Ochrana osobních údajů' })
useSeoMeta({ description: 'Jak SELLI s.r.o. zpracovává osobní údaje z rezervací, poptávek a kontaktního formuláře.' })
</script>

<template>
  <div>
    <PageHeader title="Ochrana osobních údajů" lead="Jaké údaje o vás zpracováváme, proč, jak dlouho a jaká máte práva." />
    <div class="container container--wide legal">
      <LegalDraftNotice />
      <div class="prose">
        <h2>Kdo údaje zpracovává</h2>
        <p>
          Správcem osobních údajů je <strong>{{ SITE.company }}</strong>, {{ SITE.street }}, {{ SITE.city }}, IČO
          {{ SITE.ico }}, {{ SITE.register.charAt(0).toLowerCase() + SITE.register.slice(1) }}. Ve věcech osobních údajů
          nás kontaktujte na <a :href="`mailto:${SITE.email}`">{{ SITE.email }}</a> nebo na telefonu
          {{ PRIMARY_PHONE.label }}.
        </p>

        <h2>Rezervace kurzů a webinářů</h2>
        <p>
          Zpracováváme jméno, e-mail, telefon, počet osob, poznámku a případně název firmy a IČO. Podle IČO doplníme
          fakturační údaje z veřejného registru ARES.
        </p>
        <ul>
          <li><strong>Účel:</strong> vyřízení rezervace, komunikace o kurzu a vystavení faktury.</li>
          <li><strong>Právní základ:</strong> plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR) a plnění právní povinnosti při fakturaci (čl. 6 odst. 1 písm. c) GDPR).</li>
          <li><strong>Doba uložení:</strong> kontaktní údaje nejdéle [DOPLNIT, např. 3 roky] od konání kurzu; údaje na fakturách po dobu, kterou ukládají účetní a daňové předpisy (až 10 let).</li>
        </ul>

        <h2>Zájem o další termín</h2>
        <p>
          Když je termín obsazený, můžete nám nechat kontakt. Použijeme ho jen k tomu, abychom vám dali vědět o dalším
          termínu, a smažeme ho nejpozději po 12 měsících. Právním základem je vaše žádost (čl. 6 odst. 1 písm. b) GDPR).
        </p>

        <h2>Novinky e-mailem</h2>
        <p>
          Novinky o kurzech posíláme jen tomu, kdo o ně požádá zaškrtnutím políčka. Právním základem je váš souhlas
          (čl. 6 odst. 1 písm. a) GDPR). Souhlas můžete kdykoli odvolat odkazem v e-mailu nebo zprávou na
          {{ SITE.email }}.
        </p>

        <h2>Kontaktní formulář a poptávky</h2>
        <p>
          Jméno, e-mail, případně telefon, firmu a text zprávy použijeme jen k odpovědi a k přípravě nabídky (čl. 6 odst.
          1 písm. b) GDPR). Zprávy mažeme nejpozději [DOPLNIT, např. 1 rok] po vyřízení.
        </p>

        <h2>Návštěva webu</h2>
        <p>
          Server kvůli bezpečnosti krátce eviduje technické údaje o požadavcích, například IP adresu (oprávněný zájem, čl.
          6 odst. 1 písm. f) GDPR). Jaké cookies web používá, popisují
          <NuxtLink :to="LEGAL_NAV.cookies">zásady cookies</NuxtLink>.
        </p>

        <h2>Komu údaje předáváme</h2>
        <p>
          Údaje neprodáváme. Zpracovávají je za nás jen dodavatelé, kteří pro nás zajišťují provoz webu a e-mailu:
          [DOPLNIT poskytovatele hostingu, např. Hetzner Online GmbH, Německo] a [DOPLNIT poskytovatele e-mailu]. Údaje
          zůstávají v Evropské unii.
        </p>

        <h2>Vaše práva</h2>
        <ul>
          <li>získat přístup ke svým údajům a jejich kopii,</li>
          <li>nechat opravit nepřesné údaje,</li>
          <li>požádat o výmaz nebo omezení zpracování,</li>
          <li>vznést námitku proti zpracování na základě oprávněného zájmu,</li>
          <li>na přenositelnost údajů,</li>
          <li>kdykoli odvolat souhlas, aniž by tím bylo dotčeno předchozí zpracování.</li>
        </ul>
        <p>
          Stačí napsat na <a :href="`mailto:${SITE.email}`">{{ SITE.email }}</a>. Pokud se domníváte, že s údaji
          zacházíme nesprávně, můžete podat stížnost u Úřadu pro ochranu osobních údajů, Pplk. Sochora 27, 170 00 Praha 7,
          <a href="https://uoou.gov.cz" target="_blank" rel="noopener">uoou.gov.cz</a>.
        </p>
        <p>K automatizovanému rozhodování ani profilování údaje nepoužíváme.</p>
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
