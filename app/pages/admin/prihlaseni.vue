<script setup lang="ts">
/** Přihlášení do administrace. Bez veřejné registrace – účty zakládá skript scripts/spravce.mjs. */
definePageMeta({ layout: false })
useSeoMeta({ title: 'Přihlášení do administrace', robots: 'noindex, nofollow' })

const route = useRoute()
const { loggedIn, fetch: refreshSession } = useUserSession()

const target = computed(() => {
  const back = typeof route.query.zpet === 'string' ? route.query.zpet : ''
  // jen cesty uvnitř administrace (žádné přesměrování na cizí web)
  return back.startsWith('/admin') && !back.startsWith('//') ? back : '/admin'
})

if (loggedIn.value) await navigateTo(target.value, { replace: true })

const email = ref('')
const password = ref('')
const error = ref('')
const sending = ref(false)
const errorBox = ref<HTMLElement | null>(null)

async function submit() {
  if (sending.value) return
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = 'Vyplňte e-mail i heslo.'
  } else {
    sending.value = true
    try {
      await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
      await refreshSession()
      await navigateTo(target.value, { replace: true })
      return
    } catch (err: unknown) {
      const data = (err as { data?: { data?: { message?: unknown } } }).data?.data
      error.value = typeof data?.message === 'string' ? data.message : 'Přihlášení se nepodařilo. Zkuste to znovu.'
      password.value = ''
    } finally {
      sending.value = false
    }
  }
  await nextTick()
  errorBox.value?.focus()
}
</script>

<template>
  <main class="login">
    <div class="login__card">
      <img src="/img/logo-selli.svg" alt="SELLI" width="104" height="40" class="login__logo" />
      <h1 class="login__title">Přihlášení do administrace</h1>

      <p v-if="error" ref="errorBox" class="login__error" role="alert" tabindex="-1">{{ error }}</p>

      <form class="login__form" novalidate @submit.prevent="submit">
        <FormField v-slot="f" id="login-email" label="E-mail" required>
          <input :id="f.id" v-model="email" type="email" autocomplete="username" inputmode="email" required :aria-invalid="error ? true : undefined" />
        </FormField>
        <FormField v-slot="f" id="login-password" label="Heslo" required>
          <input :id="f.id" v-model="password" type="password" autocomplete="current-password" required :aria-invalid="error ? true : undefined" />
        </FormField>
        <BaseButton type="submit" size="lg" block :loading="sending" loading-text="Přihlašuji…">Přihlásit se</BaseButton>
      </form>

      <p class="login__help">
        Zapomenuté heslo nastaví správce webu příkazem na serveru. <NuxtLink to="/">Zpět na web</NuxtLink>
      </p>
    </div>
  </main>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: var(--color-paper);
}

.login__card {
  width: 100%;
  max-width: 440px;
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel-lg);
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.login__logo {
  height: 40px;
  width: auto;
  align-self: flex-start;
}

.login__title {
  font: 600 1.625rem/2.125rem var(--font-serif);
}

.login__error {
  background: var(--color-error-soft);
  color: var(--color-error-ink);
  border-left: 4px solid var(--color-error);
  border-radius: var(--radius-field);
  padding: 12px 14px;
  font-weight: 600;
}

.login__error:focus {
  outline: none;
}

.login__form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.login__help {
  font: var(--text-legal);
  color: var(--color-muted);
}

@media (min-width: 768px) {
  .login__card {
    padding: 40px;
  }
}
</style>
