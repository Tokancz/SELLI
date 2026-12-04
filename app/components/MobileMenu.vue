<script setup lang="ts">
/** Mobilní menu přes celou obrazovku. Focus zůstává uvnitř, zavírá se Escape. */
const props = defineProps<{
  open: boolean
  links: Array<NavItem & { active: boolean }>
}>()
const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
useFocusTrap(panel, () => props.open, () => emit('close'))

watch(
  () => props.open,
  (open) => {
    if (!import.meta.client) return
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (open) nextTick(() => closeButton.value?.focus())
  },
)
onBeforeUnmount(() => {
  if (import.meta.client) document.documentElement.style.overflow = ''
})
</script>

<template>
  <Transition name="menu">
    <div v-if="open" ref="panel" class="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="mobile-menu__top">
        <NuxtLink to="/" class="mobile-menu__logo">
          <img src="/img/logo-selli.svg" alt="SELLI – úvodní stránka" width="106" height="36" />
        </NuxtLink>
        <button
          ref="closeButton"
          type="button"
          class="mobile-menu__close"
          aria-expanded="true"
          aria-controls="mobilni-menu"
          @click="emit('close')"
        >
          <IconClose :size="20" />
          Zavřít
        </button>
      </div>
      <nav id="mobilni-menu" aria-label="Hlavní navigace" class="mobile-menu__nav">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="mobile-menu__link"
          :class="{ 'is-active': link.active }"
          :aria-current="link.active ? 'page' : undefined"
        >
          {{ link.mobileLabel ?? link.label }}
        </NuxtLink>
        <div class="mobile-menu__actions">
          <BaseButton to="/akce" size="lg" block>Nejbližší termíny</BaseButton>
          <BaseButton :href="PRIMARY_PHONE.href" variant="secondary" size="lg" block>
            Volat {{ PRIMARY_PHONE.label }}
          </BaseButton>
        </div>
      </nav>
    </div>
  </Transition>
</template>

<style scoped>
.mobile-menu {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: var(--color-white);
  display: flex;
  flex-direction: column;
}

.mobile-menu__top {
  height: 72px;
  flex: none;
  padding: 0 12px 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--color-line);
}

.mobile-menu__logo img {
  height: 36px;
  width: auto;
}

.mobile-menu__close {
  height: 48px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: var(--radius-button);
  background: var(--color-ink);
  color: var(--color-white);
  font-weight: 600;
  font-size: 1.0625rem;
  cursor: pointer;
}

.mobile-menu__nav {
  flex: 1;
  overflow: auto;
  padding: 8px 20px 24px;
  display: flex;
  flex-direction: column;
}

.mobile-menu__link {
  font: 600 1.375rem/1.875rem var(--font-serif);
  text-decoration: none;
  color: var(--color-ink);
  padding: 14px 0;
  border-bottom: 1px solid var(--color-line);
}

.mobile-menu__link.is-active {
  color: var(--color-primary);
  border-left: 4px solid var(--color-primary);
  padding-left: 12px;
  margin-left: -16px;
}

.mobile-menu__actions {
  margin-top: auto;
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.menu-enter-active,
.menu-leave-active {
  transition:
    opacity var(--dur-menu) var(--ease-out),
    transform var(--dur-menu) var(--ease-out);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
