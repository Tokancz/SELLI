<script setup lang="ts">
/** Potvrzení nevratné akce (smazání) v modálním okně. Fokus jde na „Zpět“, ne na nebezpečné tlačítko. */
withDefaults(defineProps<{ open: boolean; title: string; confirmLabel: string; busy?: boolean }>(), { busy: false })
const emit = defineEmits<{ close: []; confirm: [] }>()
</script>

<template>
  <BaseModal :open="open" :title="title" width="520px" @close="emit('close')">
    <div class="confirm-text"><slot /></div>
    <template #actions>
      <BaseButton variant="secondary" data-autofocus @click="emit('close')">Zpět</BaseButton>
      <BaseButton variant="danger" :loading="busy" loading-text="Mažu…" @click="emit('confirm')">{{ confirmLabel }}</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.confirm-text {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
