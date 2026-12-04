<script setup lang="ts">
import { EVENT_TYPES, type EventType } from '#shared/types/event'

const props = defineProps<{ type: EventType }>()
const tone = computed(() => ({ webinar: 'blue', prezencni: 'green', individualni: 'warning' })[props.type])
</script>

<template>
  <span class="adm-tag adm-tag--pill" :class="`adm-tag--${tone}`">{{ EVENT_TYPES[type].label.replace(' kurz', '') }}</span>
</template>
