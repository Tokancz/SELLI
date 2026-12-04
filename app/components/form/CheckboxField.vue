<script setup lang="ts">
/** Zaškrtávací pole s popiskem vpravo (souhlasy). Text popisku přichází ve slotu. */
import type { FieldError } from '#shared/utils/validation'

const model = defineModel<boolean>({ required: true })
const props = defineProps<{ id: string; required?: boolean; error?: FieldError }>()
const errorId = computed(() => `${props.id}-err`)
</script>

<template>
  <div class="check">
    <label :for="id" class="check__label">
      <input
        :id="id"
        v-model="model"
        type="checkbox"
        class="check__box"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? errorId : undefined"
      />
      <span><slot /></span>
    </label>
    <span v-if="error" :id="errorId" class="check__error"><span aria-hidden="true">⚠ </span>{{ error.message }}</span>
  </div>
</template>

<style scoped>
.check {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.check__label {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  cursor: pointer;
}

.check__box {
  flex: none;
  width: 24px;
  height: 24px;
  margin: 2px 0 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}

.check__box[aria-invalid='true'] {
  outline: 2px solid var(--color-error);
  outline-offset: 2px;
}

.check__error {
  margin-left: 36px;
  font: 600 1rem/1.5rem var(--font-sans);
  color: var(--color-error);
}
</style>
