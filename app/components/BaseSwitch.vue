<script setup lang="ts">
/** Přepínač: role="switch" s aria-checked. Zamčený přepínač má disabled. */
const model = defineModel<boolean>({ required: true })
defineProps<{ label: string; disabled?: boolean; describedby?: string }>()
</script>

<template>
  <button
    type="button"
    role="switch"
    class="switch"
    :class="{ 'is-on': model }"
    :aria-checked="model ? 'true' : 'false'"
    :aria-label="label"
    :aria-describedby="describedby"
    :disabled="disabled"
    @click="model = !model"
  >
    <span class="switch__knob" />
  </button>
</template>

<style scoped>
.switch {
  flex: none;
  width: 56px;
  height: 32px;
  padding: 3px;
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--color-field-border);
  display: flex;
  justify-content: flex-start;
  cursor: pointer;
  transition: background-color var(--dur-fast) ease;
}

.switch.is-on {
  justify-content: flex-end;
  background: var(--color-primary);
}

.switch:disabled {
  cursor: not-allowed;
}

.switch.is-on:disabled {
  background: #6d95b6;
}

.switch__knob {
  display: block;
  width: 26px;
  height: 26px;
  border-radius: 13px;
  background: var(--color-white);
}
</style>
