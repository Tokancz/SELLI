<script setup lang="ts">
/**
 * Tlačítko / odkaz ve tvaru tlačítka.
 * - `to` → NuxtLink, `href` → <a>, jinak <button>.
 * - loading: spinner + text (výchozí „Odesílám…“), aria-busy, nejde kliknout znovu.
 */
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'text' | 'danger' | 'quiet'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    to?: RouteLocationRaw
    href?: string
    loading?: boolean
    loadingText?: string
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', loadingText: 'Odesílám…' },
)

const NuxtLinkComponent = resolveComponent('NuxtLink')
const tag = computed(() => (props.to ? NuxtLinkComponent : props.href ? 'a' : 'button'))
const isButton = computed(() => !props.to && !props.href)
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :type="isButton ? type : undefined"
    :disabled="isButton ? disabled || loading : undefined"
    :aria-busy="loading ? 'true' : undefined"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'is-loading': loading }]"
  >
    <template v-if="loading">
      <IconSpinner class="btn__spinner" :size="20" />
      {{ loadingText }}
    </template>
    <slot v-else />
  </component>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 12px 24px;
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-button);
  background: var(--color-primary);
  color: var(--color-white);
  font: 600 1.125rem/1.5rem var(--font-sans);
  text-decoration: none;
  text-align: center;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease,
    color var(--dur-fast) ease;
}

.btn:hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
  color: var(--color-white);
}

.btn--secondary {
  background: var(--color-white);
  color: var(--color-primary);
}

.btn--secondary:hover {
  background: var(--color-primary-soft);
  color: var(--color-primary-hover);
}

.btn--quiet {
  background: var(--color-white);
  color: var(--color-primary);
  border-color: var(--color-line);
  border-radius: var(--radius-panel);
}

.btn--quiet:hover {
  background: var(--color-primary-soft);
  border-color: var(--color-line-strong);
  color: var(--color-primary-hover);
}

.btn--danger {
  background: var(--color-white);
  color: var(--color-error);
  border-color: var(--color-error-border);
  border-radius: var(--radius-panel);
}

.btn--danger:hover {
  background: var(--color-error-soft);
  border-color: var(--color-error);
  color: var(--color-error);
}

.btn--text {
  background: transparent;
  border-color: transparent;
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
  padding-inline: 8px;
}

.btn--text:hover {
  background: transparent;
  border-color: transparent;
  color: var(--color-primary-hover);
}

.btn--sm {
  min-height: 44px;
  padding: 8px 14px;
  font-size: 1rem;
}

.btn--lg {
  min-height: 56px;
  padding: 14px 24px;
  font-size: 1.1875rem;
}

.btn--block {
  display: flex;
  width: 100%;
}

.btn:disabled:not(.is-loading) {
  background: var(--color-disabled-bg);
  border-color: var(--color-disabled-bg);
  color: var(--color-disabled-fg);
  cursor: not-allowed;
}

.btn.is-loading {
  opacity: 0.85;
  cursor: progress;
}

.btn__spinner {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
