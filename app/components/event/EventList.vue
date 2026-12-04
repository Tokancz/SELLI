<script setup lang="ts">
/** Seznam řádků termínů se silnou linkou nahoře. Spouští „zapsání“ obsazených míst. */
import type { CourseEvent } from '#shared/types/event'

defineProps<{ events: CourseEvent[]; bordered?: boolean }>()

const root = ref<HTMLElement | null>(null)
provideTallyReveal(root)
</script>

<template>
  <div ref="root" class="event-list" :class="{ 'event-list--bordered': bordered }">
    <!-- vnitřní obal bez odsazení: na něm běží plynulé přeskládání po změně filtru (anime.js createLayout) -->
    <div class="event-list__rows">
      <EventRow v-for="(event, i) in events" :key="event.id" :event="event" :index="i" />
    </div>
  </div>
</template>

<style scoped>
.event-list {
  display: flex;
  flex-direction: column;
  background: var(--color-white);
}

.event-list__rows {
  display: flex;
  flex-direction: column;
}

.event-list--bordered {
  border-top: 2px solid var(--color-ink);
}

@media (min-width: 768px) {
  .event-list--bordered {
    padding-inline: 24px;
  }
}
</style>
