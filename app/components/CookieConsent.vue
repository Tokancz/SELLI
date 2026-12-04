<script setup lang="ts">
/**
 * Cookie lišta + okno nastavení.
 * „Odmítnout“ a „Přijmout vše“ jsou stejně výrazná tlačítka (požadavek ÚOOÚ / EDPB),
 * „Nastavení“ je textové tlačítko. Analytické a marketingové jsou předem vypnuté.
 */
const config = useRuntimeConfig()
const { decided, settingsOpen, consent, acceptAll, rejectAll, save, openSettings, closeSettings } = useCookieConsent()

// Lištu ukážeme až na klientu, aby se server-render nelišil podle cookie a nepřekrývala obsah při načtení.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

const showBar = computed(() => config.public.cookieConsent && mounted.value && !decided.value && !settingsOpen.value)

// Dokud je lišta vidět, odsadíme konec stránky o její výšku, aby nepřekrývala obsah natrvalo
const bar = ref<HTMLElement | null>(null)
watch(
  [showBar, bar],
  async () => {
    if (!import.meta.client) return
    await nextTick()
    document.body.style.paddingBottom = showBar.value && bar.value ? `${bar.value.offsetHeight + 24}px` : ''
  },
  { flush: 'post' },
)

const draft = reactive({ analytics: false, marketing: false })
watch(settingsOpen, (open) => {
  if (open) {
    draft.analytics = consent.value?.analytics ?? false
    draft.marketing = consent.value?.marketing ?? false
  }
})

const categories = [
  {
    key: 'necessary' as const,
    name: 'Nezbytné',
    desc: 'Zajišťují základní funkce webu a uložení vaší volby. Vždy zapnuté.',
  },
  {
    key: 'analytics' as const,
    name: 'Analytické',
    desc: 'Anonymní statistiky návštěvnosti, abychom věděli, co zlepšit.',
  },
  {
    key: 'marketing' as const,
    name: 'Marketingové',
    desc: 'Měření účinnosti reklam a kampaní.',
  },
]
const alwaysOn = ref(true)
</script>

<template>
  <div v-if="config.public.cookieConsent">
    <Transition name="bar">
      <section v-if="showBar" ref="bar" class="cookie-bar" aria-labelledby="cookie-bar-title">
        <div class="cookie-bar__text">
          <h2 id="cookie-bar-title" class="cookie-bar__title">Cookies na tomto webu</h2>
          <p>
            Nezbytné cookies potřebujeme, aby web fungoval. Analytické a marketingové použijeme jen s vaším souhlasem.
            <NuxtLink :to="LEGAL_NAV.cookies">Zásady cookies</NuxtLink>
          </p>
        </div>
        <div class="cookie-bar__actions">
          <BaseButton variant="text" class="cookie-bar__settings" @click="openSettings">Nastavení</BaseButton>
          <BaseButton class="cookie-bar__choice" @click="rejectAll">Odmítnout</BaseButton>
          <BaseButton class="cookie-bar__choice" @click="acceptAll">Přijmout vše</BaseButton>
        </div>
      </section>
    </Transition>

    <BaseModal :open="settingsOpen" title="Nastavení cookies" @close="closeSettings">
      <div v-for="cat in categories" :key="cat.key" class="cookie-cat">
        <div class="cookie-cat__text">
          <b :id="`ck-${cat.key}`">{{ cat.name }}</b>
          <span :id="`ck-${cat.key}-desc`" class="cookie-cat__desc">{{ cat.desc }}</span>
        </div>
        <BaseSwitch
          v-if="cat.key === 'necessary'"
          v-model="alwaysOn"
          :label="cat.name"
          :describedby="`ck-${cat.key}-desc`"
          disabled
        />
        <BaseSwitch v-else v-model="draft[cat.key]" :label="cat.name" :describedby="`ck-${cat.key}-desc`" />
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="save({ ...draft })">Uložit výběr</BaseButton>
        <BaseButton @click="rejectAll">Odmítnout vše</BaseButton>
        <BaseButton @click="acceptAll">Přijmout vše</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.cookie-bar {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 40;
  max-width: 1392px;
  margin-inline: auto;
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-bar);
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  align-items: center;
}

.cookie-bar__text {
  flex: 1 1 560px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font: 400 1rem/1.5rem var(--font-sans);
  color: var(--color-ink-soft);
}

.cookie-bar__title {
  font: 600 1.1875rem/1.75rem var(--font-serif);
}

.cookie-bar__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
}

.cookie-bar__settings {
  grid-column: 1 / -1;
  order: 3;
}

.cookie-bar__choice {
  font-size: 1.0625rem;
}

@media (min-width: 768px) {
  .cookie-bar {
    left: 24px;
    right: 24px;
    bottom: 24px;
    padding: 20px 24px;
  }

  .cookie-bar__text {
    font-size: 1.0625rem;
    line-height: 1.625rem;
  }

  .cookie-bar__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    width: auto;
  }

  .cookie-bar__settings {
    order: 0;
  }

  .cookie-bar__choice {
    min-width: 160px;
    min-height: 48px;
  }
}

.cookie-cat {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  justify-content: space-between;
  border-top: 1px solid var(--color-line);
  padding-top: 16px;
}

.cookie-cat__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cookie-cat__desc {
  font: var(--text-small);
  color: var(--color-muted);
}

.bar-enter-active,
.bar-leave-active {
  transition:
    opacity var(--dur-menu) var(--ease-out),
    transform var(--dur-menu) var(--ease-out);
}

.bar-enter-from,
.bar-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
