<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: notFound.value ? 'Stránka nenalezena' : 'Chyba' })
</script>

<template>
  <NuxtLayout>
    <div class="container error-page">
      <h1>{{ notFound ? 'Tuto stránku jsme nenašli' : 'Něco se pokazilo' }}</h1>
      <p class="lead measure">
        {{
          notFound
            ? 'Odkaz může být starý nebo v něm je překlep. Zkuste aktuální termíny kurzů, nebo nám zavolejte.'
            : `Omlouváme se, stránku se nepodařilo zobrazit. Zkuste to za chvíli znovu, nebo volejte ${PRIMARY_PHONE.label}.`
        }}
      </p>
      <div class="error-page__actions">
        <BaseButton @click="clearError({ redirect: '/akce' })">Aktuální termíny</BaseButton>
        <BaseButton variant="secondary" @click="clearError({ redirect: '/' })">Úvodní stránka</BaseButton>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.error-page {
  padding-block: 72px 96px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.error-page h1 {
  font: var(--text-h1);
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
