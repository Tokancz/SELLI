<script setup lang="ts">
/**
 * Hlavička webu. Pod 768 px se zobrazí mobilní varianta (logo, telefon, Menu),
 * menu se pak otevírá přes celou obrazovku (MobileMenu).
 */
const route = useRoute()
const menuOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)

const links = computed(() =>
  MAIN_NAV.map((item) => ({ ...item, active: isNavActive(item, route.path) })),
)

function closeMenu(returnFocus = true) {
  menuOpen.value = false
  if (returnFocus) nextTick(() => menuButton.value?.focus())
}

// Po přechodu na jinou stránku menu zavřít
watch(
  () => route.fullPath,
  () => {
    if (menuOpen.value) closeMenu(false)
  },
)
</script>

<template>
  <header class="site-header">
    <!-- Desktop a tablet -->
    <div class="site-header__bar container container--wide">
      <NuxtLink to="/" class="site-header__logo">
        <img src="/img/logo-selli.svg" alt="SELLI – úvodní stránka" width="118" height="40" />
      </NuxtLink>
      <nav aria-label="Hlavní navigace" class="site-header__nav">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="site-header__link"
          :class="{ 'is-active': link.active }"
          :aria-current="link.active ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>
        <NuxtLink to="/akce" class="site-header__cta">Nejbližší termíny</NuxtLink>
      </nav>
    </div>

    <!-- Mobil -->
    <div class="site-header__mobile">
      <NuxtLink to="/" class="site-header__logo">
        <img src="/img/logo-selli.svg" alt="SELLI – úvodní stránka" width="106" height="36" />
      </NuxtLink>
      <div class="site-header__mobile-actions">
        <a :href="PRIMARY_PHONE.href" :aria-label="`Zavolat ${PRIMARY_PHONE.label}`" class="site-header__phone">
          <IconPhone :size="24" />
        </a>
        <button
          ref="menuButton"
          type="button"
          class="site-header__menu-btn"
          aria-expanded="false"
          aria-controls="mobilni-menu"
          @click="menuOpen = true"
        >
          <IconMenu :size="22" />
          Menu
        </button>
      </div>
    </div>

    <MobileMenu :open="menuOpen" :links="links" @close="closeMenu()" />
  </header>
</template>

<style scoped>
.site-header {
  background: var(--color-white);
  border-bottom: 1px solid var(--color-line);
}

.site-header__bar {
  display: none;
}

.site-header__logo {
  display: flex;
  align-items: center;
  flex: none;
}

.site-header__logo img {
  height: 40px;
  width: auto;
}

.site-header__nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
}

.site-header__link {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 10px;
  border-radius: var(--radius-field);
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  color: var(--color-ink);
}

.site-header__link:hover {
  color: var(--color-primary-hover);
}

.site-header__link.is-active {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.site-header__cta {
  display: flex;
  align-items: center;
  min-height: 48px;
  margin-left: 10px;
  padding: 12px 18px;
  border-radius: var(--radius-button);
  background: var(--color-primary);
  color: var(--color-white);
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition: background-color var(--dur-fast) ease;
}

.site-header__cta:hover {
  background: var(--color-primary-hover);
  color: var(--color-white);
}

.site-header__mobile {
  height: 72px;
  padding: 0 12px 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.site-header__mobile .site-header__logo img {
  height: 36px;
}

.site-header__mobile-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.site-header__phone {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.site-header__menu-btn {
  height: 48px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: var(--radius-panel);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 600;
  font-size: 1.0625rem;
  cursor: pointer;
}

@media (min-width: 768px) {
  .site-header__bar {
    min-height: 96px;
    padding-block: 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 24px;
  }

  .site-header__mobile {
    display: none;
  }
}
</style>
