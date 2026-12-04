<script setup lang="ts">
useHead({ title: 'Odesláno' })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div class="container" style="max-width: 760px; padding-block: 72px 96px; display: grid; gap: 24px">
    <h1 style="font: var(--text-h1)">Děkujeme, máme to</h1>
    <p class="lead">Ozveme se vám e-mailem. Kdyby něco spěchalo, volejte {{ PRIMARY_PHONE.label }}.</p>
    <div><BaseButton to="/akce">Další termíny</BaseButton></div>
  </div>
</template>
