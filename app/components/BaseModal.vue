<script setup lang="ts">
/**
 * Modální okno: role="dialog", aria-modal, focus na první prvek, past focusu,
 * Escape zavírá, po zavření se focus vrací na prvek, který okno otevřel.
 */
const props = withDefaults(defineProps<{ open: boolean; title: string; width?: string }>(), { width: '620px' })
const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLElement | null>(null)
const titleId = useId()
let opener: HTMLElement | null = null

useFocusTrap(dialog, () => props.open, () => emit('close'))

watch(
  () => props.open,
  async (open) => {
    if (!import.meta.client) return
    if (open) {
      opener = document.activeElement as HTMLElement | null
      document.documentElement.style.overflow = 'hidden'
      await nextTick()
      const first = dialog.value?.querySelector<HTMLElement>(
        '[data-autofocus], button:not([disabled]), a[href], input:not([disabled]), select, textarea',
      )
      first?.focus()
    } else {
      document.documentElement.style.overflow = ''
      opener?.focus?.()
      opener = null
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (import.meta.client) document.documentElement.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" @mousedown.self="emit('close')">
        <div
          ref="dialog"
          class="modal__window"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :style="{ maxWidth: width }"
        >
          <div class="modal__head">
            <h2 :id="titleId" class="modal__title">{{ title }}</h2>
            <button type="button" class="modal__close" aria-label="Zavřít" @click="emit('close')">
              <IconClose :size="20" :stroke-width="2.2" />
            </button>
          </div>
          <div class="modal__body">
            <slot />
          </div>
          <div v-if="$slots.actions" class="modal__actions">
            <slot name="actions" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--color-backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
}

.modal__window {
  width: 100%;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  background: var(--color-white);
  border-radius: var(--radius-panel-lg);
  box-shadow: var(--shadow-modal);
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.modal__title {
  font: 600 1.625rem/2.125rem var(--font-serif);
}

.modal__close {
  flex: none;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--color-paper);
  color: var(--color-ink);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.modal__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
  border-top: 1px solid var(--color-line);
  padding-top: 20px;
}

@media (max-width: 767px) {
  .modal__window {
    padding: 24px 20px;
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--dur-menu) var(--ease-out);
}

.modal-enter-active .modal__window,
.modal-leave-active .modal__window {
  transition:
    opacity var(--dur-menu) var(--ease-out),
    transform var(--dur-menu) var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__window,
.modal-leave-to .modal__window {
  opacity: 0;
  transform: scale(0.98);
}
</style>
