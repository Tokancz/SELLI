<script setup lang="ts">
/** Úprava akce. Po uložení nebo změně rezervací se data načtou znovu. */
import type { AdminEventDetail } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { data, refresh, error } = await useFetch<AdminEventDetail>(() => `/api/admin/events/${route.params.id}`)
if (error.value) {
  throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Akce nenalezena', fatal: true })
}
useSeoMeta({ title: () => data.value?.event.title ?? 'Akce' })
</script>

<template>
  <AdminEventEditor v-if="data" :key="data.event.id" :detail="data" @saved="refresh()" @changed="refresh()" />
</template>
