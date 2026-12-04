<script setup lang="ts">
/** Stav akce v administraci: Zveřejněno / Skryto z webu / Koncept / Proběhlo / Zrušeno */
import { EVENT_STATUSES, type CourseEvent } from '#shared/types/event'

const props = defineProps<{ event: Pick<CourseEvent, 'status' | 'published' | 'start' | 'end'> }>()

const state = computed(() => {
  const e = props.event
  const ended = e.start !== null && (e.end ?? e.start) <= new Date().toISOString()
  if (e.status === 'zruseno') return { label: EVENT_STATUSES.zruseno, tone: 'error' }
  if (e.status === 'probehlo' || (ended && e.status === 'zverejneno')) return { label: EVENT_STATUSES.probehlo, tone: 'past' }
  if (e.status === 'koncept') return { label: EVENT_STATUSES.koncept, tone: 'neutral' }
  if (!e.published) return { label: 'Skryto z webu', tone: 'warning' }
  return { label: EVENT_STATUSES.zverejneno, tone: 'green' }
})
</script>

<template>
  <span class="adm-tag" :class="`adm-tag--${state.tone}`">{{ state.label }}</span>
</template>
