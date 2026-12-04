<script setup lang="ts">
import type { AdminNewsItem } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const { data, refresh, error } = await useFetch<AdminNewsItem>(() => `/api/admin/news/${route.params.id}`)
if (error.value) {
  throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Aktualita nenalezena', fatal: true })
}
useSeoMeta({ title: () => data.value?.title ?? 'Aktualita' })
</script>

<template>
  <AdminNewsEditor v-if="data" :key="data.id" :item="data" @saved="refresh()" />
</template>
