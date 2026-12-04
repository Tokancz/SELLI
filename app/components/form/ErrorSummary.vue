<script setup lang="ts">
/** Souhrn chyb nad formulářem: role="alert", odkazy na pole, po zobrazení dostane focus. */
import type { FieldError } from '#shared/utils/validation'

const props = defineProps<{ errors: Array<{ id: string; error: FieldError }> }>()
const root = ref<HTMLElement | null>(null)

const title = computed(() => {
  const n = props.errors.length
  return `Formulář obsahuje ${n} ${plural(n, 'chybu', 'chyby', 'chyb')}:`
})

function focusField(id: string) {
  const el = document.getElementById(id)
  el?.focus()
  el?.scrollIntoView({ block: 'center' })
}

defineExpose({ focus: () => root.value?.focus() })
</script>

<template>
  <div ref="root" role="alert" tabindex="-1" class="summary">
    <b>{{ title }}</b>
    <ul>
      <li v-for="item in errors" :key="item.id">
        <a :href="`#${item.id}`" @click.prevent="focusField(item.id)">{{ item.error.summary }}</a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.summary {
  background: var(--color-error-soft);
  border: 1px solid var(--color-error-border);
  border-radius: var(--radius-button);
  padding: 16px 20px;
  color: var(--color-error-ink);
}

.summary ul {
  margin: 6px 0 0;
  padding-left: 22px;
}

.summary a {
  color: var(--color-error-ink);
}
</style>
