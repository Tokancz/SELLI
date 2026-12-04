<script setup lang="ts">
import { RESERVATION_STATUSES, type ReservationStatus } from '#shared/types/admin'

const props = defineProps<{ status: ReservationStatus }>()
const tone = computed(() => ({ nova: 'warning', potvrzena: 'green', zrusena: 'neutral' })[props.status])
</script>

<template>
  <span class="adm-tag" :class="`adm-tag--${tone}`">{{ RESERVATION_STATUSES[status] }}</span>
</template>
