<script setup lang="ts">
useHead({ title: 'Poradenství' })
useSeoMeta({
  description:
    'Poradenství pro malé a střední firmy v oblasti účetnictví a pracovního práva a poradenství pro nezaměstnané. Osobně, individuálně a důvěrně.',
})
</script>

<template>
  <div>
    <PageHeader
      title="Poradenství"
      lead="Poradíme s účetnictvím a pracovním právem, srozumitelně a bez zbytečných odborných výrazů. Osobně, individuálně a důvěrně."
    />
    <div class="container container--wide split">
      <div class="prose">
        <h2>Pro firmy</h2>
        <p>
          Konzultace pro malé a střední firmy probíhají osobně a individuálně, podle toho, co právě řešíte. Účetnictví,
          daně, mzdy nebo pracovněprávní vztahy se zaměstnanci. Vše, co nám řeknete, zůstává mezi námi.
        </p>

        <h2>Pro nezaměstnané</h2>
        <p>
          Pomáháme lidem bez práce najít cestu zpět. Zaměřujeme se na zvládání zátěžových situací a sebepoznání, a
          také na ty, kdo se cítí nespravedlivě odstavení nebo vyloučení.
        </p>

        <h2>Kolik to stojí</h2>
        <p>Úvodní konzultaci poskytujeme zdarma. Cenu dalšího poradenství domluvíme podle rozsahu.</p>
      </div>
      <InquiryForm
        kind="poradenstvi"
        class="split__form"
        title="Domluvit konzultaci"
        intro="Napište stručně, s čím potřebujete pomoct. Ozveme se a domluvíme termín."
        submit-label="Odeslat"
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
