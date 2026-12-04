<script setup lang="ts">
/**
 * Layout administrace: tmavé boční menu 240 px vlevo, obsah vpravo.
 * Na úzké obrazovce je menu nad obsahem (vodorovně posuvné).
 */
import '~/assets/css/admin.css'

useSeoMeta({ robots: 'noindex, nofollow' })
useHead({ titleTemplate: (title) => (title ? `${title} | SELLI administrace` : 'SELLI administrace') })

const route = useRoute()
const { user, clear } = useUserSession()
const { counts, refreshCounts } = useAdmin()

const NAV = [
  { to: '/admin', label: 'Přehled', exact: true },
  { to: '/admin/akce', label: 'Akce' },
  { to: '/admin/rezervace', label: 'Rezervace', badge: 'newReservations' as const },
  { to: '/admin/poptavky', label: 'Poptávky', badge: 'openInquiries' as const },
  { to: '/admin/aktuality', label: 'Aktuality' },
  { to: '/admin/kategorie', label: 'Kategorie služeb' },
]

function isActive(item: { to: string; exact?: boolean }) {
  return item.exact ? route.path === item.to : route.path === item.to || route.path.startsWith(`${item.to}/`)
}

onMounted(refreshCounts)
watch(() => route.fullPath, refreshCounts)

async function logout() {
  await clear()
  await navigateTo('/admin/prihlaseni')
}
</script>

<template>
  <div class="admin">
    <a href="#obsah" class="skip-link">Přeskočit na obsah</a>
    <nav class="admin__nav" aria-label="Administrace">
      <div class="admin__brand">
        <img src="/img/logo-selli-bila.svg" alt="SELLI" width="83" height="32" />
        <span>administrace</span>
      </div>
      <ul class="admin__menu">
        <li v-for="item in NAV" :key="item.to">
          <NuxtLink :to="item.to" class="admin__link" :class="{ 'is-active': isActive(item) }" :aria-current="isActive(item) ? 'page' : undefined">
            {{ item.label }}
            <span v-if="item.badge && counts[item.badge] > 0" class="admin__badge">
              {{ counts[item.badge] }}<span class="sr-only"> {{ item.badge === 'newReservations' ? 'nových' : 'nevyřízených' }}</span>
            </span>
          </NuxtLink>
        </li>
        <li><a href="/" target="_blank" class="admin__link">Zobrazit web ↗</a></li>
      </ul>
      <div class="admin__user">
        <span>Přihlášen: {{ user?.name }}</span>
        <button type="button" class="admin__logout" @click="logout">Odhlásit se</button>
      </div>
    </nav>
    <main id="obsah" tabindex="-1" class="admin__main">
      <slot />
    </main>
    <ToastHost />
  </div>
</template>

<style scoped>
.admin {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-paper);
  font: 400 1.0625rem/1.625rem var(--font-sans);
}

.admin__nav {
  background: var(--color-night);
  color: var(--color-white);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.admin__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px 8px;
}

.admin__brand img {
  height: 32px;
  width: auto;
}

.admin__brand span {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-on-night);
  border-left: 1px solid var(--color-night-line);
  padding-left: 10px;
}

.admin__menu {
  list-style: none;
  margin: 0;
  padding: 0 0 4px;
  display: flex;
  gap: 4px;
  overflow-x: auto;
}

.admin__link {
  color: var(--color-on-night-strong);
  text-decoration: none;
  font-weight: 600;
  padding: 10px 12px;
  border-radius: var(--radius-panel);
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  white-space: nowrap;
}

.admin__link:hover {
  background: var(--color-night-line);
  color: var(--color-white);
}

.admin__link.is-active {
  background: var(--color-primary);
  color: var(--color-white);
}

.admin__badge {
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: var(--radius-pill);
  background: var(--color-warning-soft);
  color: var(--color-warning-ink);
  font-size: 0.875rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.admin__user {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: center;
  padding: 0 8px;
  font-size: 0.9375rem;
  color: var(--color-on-night);
}

.admin__logout {
  border: 0;
  background: none;
  padding: 10px 0;
  color: var(--color-white);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.admin__main {
  flex: 1;
  min-width: 0;
  padding: 24px 16px 56px;
}

.admin__main:focus {
  outline: none;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 12px;
  z-index: 60;
  background: var(--color-white);
  color: var(--color-ink);
  padding: 12px 18px;
  border-radius: var(--radius-button);
  border: 2px solid var(--color-ink);
  font-weight: 600;
}

.skip-link:focus {
  left: 16px;
}

@media (min-width: 1024px) {
  .admin {
    flex-direction: row;
  }

  .admin__nav {
    flex: none;
    width: 240px;
    padding: 24px 16px;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
  }

  .admin__brand {
    padding-bottom: 24px;
  }

  .admin__menu {
    flex-direction: column;
    overflow: visible;
  }

  .admin__user {
    margin-top: auto;
    flex-direction: column;
    align-items: flex-start;
    border-top: 1px solid var(--color-night-line);
    padding: 16px 8px 0;
  }

  .admin__logout {
    padding: 4px 0;
  }

  .admin__main {
    padding: 32px 40px 56px;
  }
}
</style>
