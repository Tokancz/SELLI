<script setup lang="ts">
/** Upozornění, že jde o pracovní verzi právního textu. Odstraňte, až SELLI dodá finální znění. */
</script>

<template>
  <div class="draft" role="note">
    <b>Pracovní verze.</b> Finální znění dodá SELLI. Údaje v hranatých závorkách je potřeba doplnit a text nechat
    zkontrolovat.
  </div>
</template>

<style scoped>
.draft {
  background: var(--color-warning-soft);
  color: var(--color-warning-ink);
  border-radius: var(--radius-button);
  padding: 12px 16px;
  font: var(--text-small);
  max-width: 42em;
}
</style>
