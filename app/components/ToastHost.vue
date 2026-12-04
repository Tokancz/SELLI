<script setup lang="ts">
/** Zobrazuje oznámení z useToast(). Úspěch role="status", chyba role="alert". */
const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="toasts">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.type}`"
        :role="toast.type === 'error' ? 'alert' : 'status'"
      >
        <span v-if="toast.type === 'success'" class="toast__icon"><IconCheck :size="14" /></span>
        <p class="toast__msg">
          <b v-if="toast.type === 'success'">{{ toast.message }}</b>
          <template v-else>{{ toast.message }}</template>
        </p>
        <button type="button" class="toast__close" aria-label="Zavřít oznámení" @click="dismiss(toast.id)">
          <IconClose :size="18" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  top: 16px;
  right: 16px;
  left: 16px;
  z-index: 110;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  max-width: 480px;
  display: flex;
  gap: 12px;
  align-items: center;
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  padding: 8px 8px 8px 16px;
  box-shadow: var(--shadow-overlay);
}

.toast--error {
  background: var(--color-error-soft);
  border-color: var(--color-error-border);
  color: var(--color-error-ink);
}

.toast__icon {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--color-green);
  color: var(--color-white);
  display: flex;
  align-items: center;
  justify-content: center;
}

.toast__msg {
  flex: 1;
  padding-block: 6px;
}

.toast__close {
  flex: none;
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-button);
  cursor: pointer;
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity var(--dur-toast) var(--ease-out),
    transform var(--dur-toast) var(--ease-out);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
