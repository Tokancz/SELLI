<script setup lang="ts">
/**
 * Obal pole formuláře: popisek nad polem, „(nepovinné)“ / hvězdička, nápověda a chyba.
 * Pole samotné je ve slotu a dostane id, aria-describedby a aria-invalid.
 */
import type { FieldError } from '#shared/utils/validation'

const props = defineProps<{
  id: string
  label: string
  required?: boolean
  error?: FieldError
  hint?: string
}>()

const hintId = computed(() => `${props.id}-hint`)
const errorId = computed(() => `${props.id}-err`)
const describedby = computed(
  () => [props.error ? errorId.value : null, props.hint ? hintId.value : null].filter(Boolean).join(' ') || undefined,
)
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id" class="field__label">
      {{ label }}<template v-if="required"> *</template>
      <span v-else class="field__optional">(nepovinné)</span>
    </label>
    <slot :id="id" :describedby="describedby" :invalid="error ? true : undefined" />
    <span v-if="error" :id="errorId" class="field__error">
      <span aria-hidden="true">⚠ </span>{{ error.message }}
    </span>
    <span v-if="hint" :id="hintId" class="field__hint">{{ hint }}</span>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field__label {
  font-weight: 600;
}

.field__optional {
  font-weight: 400;
  color: var(--color-muted);
  margin-left: 4px;
}

.field__error {
  font: 600 1rem/1.5rem var(--font-sans);
  color: var(--color-error);
}

.field__hint {
  font: var(--text-small);
  color: var(--color-muted);
}

.field :deep(input:not([type='checkbox']):not([type='radio'])),
.field :deep(select),
.field :deep(textarea) {
  width: 100%;
  min-height: 52px;
  padding: 12px 14px;
  border: 1px solid var(--color-field-border);
  border-radius: var(--radius-field);
  background: var(--color-white);
  color: var(--color-ink);
  font: 400 1.125rem/1.5rem var(--font-sans);
}

.field :deep(textarea) {
  resize: vertical;
}

.field :deep(input[aria-invalid='true']:not([type='checkbox']):not([type='radio'])),
.field :deep(select[aria-invalid='true']),
.field :deep(textarea[aria-invalid='true']) {
  border: 2px solid var(--color-error);
  padding: 11px 13px;
}
</style>
