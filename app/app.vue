<script setup lang="ts">
// Titulek stránky: „Název | SELLI“, úvod jen „SELLI – Podpoříme Váš profesní růst“
useHead({
  titleTemplate: (title?: string) => (title ? `${title} | SELLI` : 'SELLI – Podpoříme Váš profesní růst'),
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
