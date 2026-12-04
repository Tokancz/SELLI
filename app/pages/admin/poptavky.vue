<script setup lang="ts">
/** Poptávky a zprávy z formulářů webu. Označit jako vyřízené, smazat (GDPR – po vyřízení už nejsou potřeba). */
import type { AdminInquiry } from '#shared/types/admin'
import { INQUIRY_LABELS } from '#shared/utils/validation'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Poptávky' })

const TABS = [
  { key: 'nevyrizene', label: 'Nevyřízené' },
  { key: 'vyrizene', label: 'Vyřízené' },
  { key: 'vse', label: 'Vše' },
] as const

const route = useRoute()
const { handleError, toast, refreshCounts } = useAdmin()
const tab = computed(() => TABS.find((t) => t.key === route.query.stav)?.key ?? 'nevyrizene')
const { data: list, refresh } = await useFetch<AdminInquiry[]>('/api/admin/inquiries', { query: { stav: tab }, default: () => [] })

const KIND_LABELS: Record<string, string> = { ...INQUIRY_LABELS, kontakt: 'Kontaktní formulář' }

async function setHandled(item: AdminInquiry, handled: boolean) {
  try {
    await $fetch(`/api/admin/inquiries/${item.id}`, { method: 'PUT', body: { handled } })
    toast.success(handled ? 'Označeno jako vyřízené' : 'Vráceno mezi nevyřízené')
    await Promise.all([refresh(), refreshCounts()])
  } catch (error) {
    await handleError(error, 'Změnu se nepodařilo uložit.')
  }
}

const toDelete = ref<AdminInquiry | null>(null)
const busy = ref(false)
async function remove() {
  if (!toDelete.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/inquiries/${toDelete.value.id}`, { method: 'DELETE' })
    toast.success('Zpráva smazána')
    toDelete.value = null
    await Promise.all([refresh(), refreshCounts()])
  } catch (error) {
    await handleError(error, 'Zprávu se nepodařilo smazat.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text">
        <h1>Poptávky</h1>
        <span class="muted">Zprávy z kontaktního formuláře a poptávky kurzů, účetních služeb a poradenství.</span>
      </div>
    </div>

    <nav class="adm-tabs" aria-label="Zobrazit poptávky">
      <BaseButton
        v-for="t in TABS"
        :key="t.key"
        :to="{ query: t.key === 'nevyrizene' ? {} : { stav: t.key } }"
        size="sm"
        :variant="tab === t.key ? 'primary' : 'quiet'"
        :aria-current="tab === t.key ? 'page' : undefined"
      >
        {{ t.label }}
      </BaseButton>
    </nav>

    <p v-if="!list.length" class="adm-panel adm-empty">
      {{ tab === 'nevyrizene' ? 'Všechny poptávky jsou vyřízené.' : 'Žádné zprávy.' }}
    </p>

    <article v-for="m in list" :key="m.id" class="adm-panel msg" :class="{ 'is-handled': m.handled }">
      <header class="msg__head">
        <div>
          <span class="adm-tag" :class="m.handled ? 'adm-tag--neutral' : 'adm-tag--warning'">{{ m.handled ? 'Vyřízeno' : 'Nové' }}</span>
          <h2 class="msg__title">{{ KIND_LABELS[m.kind] ?? m.kind }}</h2>
        </div>
        <span class="adm-sub">{{ formatDate(m.createdAt) }} {{ formatTime(m.createdAt) }}</span>
      </header>
      <dl class="msg__meta">
        <dt>Od</dt>
        <dd><b>{{ m.name }}</b><template v-if="m.company">, {{ m.company }}</template></dd>
        <template v-if="m.email"><dt>E-mail</dt><dd><a :href="`mailto:${m.email}`">{{ m.email }}</a></dd></template>
        <template v-if="m.phone"><dt>Telefon</dt><dd><a :href="`tel:${m.phone}`">{{ m.phone }}</a></dd></template>
        <template v-if="m.details?.place"><dt>Místo</dt><dd>{{ m.details.place }}</dd></template>
        <template v-if="m.details?.term"><dt>Termín</dt><dd>{{ m.details.term }}</dd></template>
        <template v-if="m.details?.topics?.length"><dt>Témata</dt><dd>{{ m.details.topics.join(', ') }}</dd></template>
      </dl>
      <p v-if="m.message" class="msg__text">{{ m.message }}</p>
      <div class="msg__actions">
        <BaseButton v-if="m.email && !m.handled" size="sm" :href="`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (KIND_LABELS[m.kind] ?? 'Vaše zpráva'))}`">
          Odpovědět e-mailem
        </BaseButton>
        <BaseButton size="sm" variant="quiet" @click="setHandled(m, !m.handled)">
          {{ m.handled ? 'Vrátit mezi nevyřízené' : 'Označit jako vyřízené' }}
        </BaseButton>
        <BaseButton size="sm" variant="danger" :aria-label="`Smazat zprávu od ${m.name}`" @click="toDelete = m">
          <IconTrash :size="18" /> Smazat
        </BaseButton>
      </div>
    </article>

    <AdminConfirm :open="toDelete !== null" title="Smazat zprávu?" confirm-label="Smazat zprávu" :busy="busy" @close="toDelete = null" @confirm="remove">
      <p>Zpráva od <b>{{ toDelete?.name }}</b> se smaže i s kontaktními údaji. Tento krok nejde vrátit.</p>
    </AdminConfirm>
  </div>
</template>

<style scoped>
.msg {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.msg.is-handled {
  opacity: 0.85;
}

.msg__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}

.msg__head > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.msg__title {
  font: 600 1.25rem/1.75rem var(--font-serif);
}

.msg__meta {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 4px 20px;
  margin: 0;
}

.msg__meta dt {
  font-weight: 600;
  color: var(--color-muted);
}

.msg__meta dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.msg__text {
  white-space: pre-line;
  max-width: 70ch;
  border-left: 3px solid var(--color-line);
  padding-left: 14px;
}

.msg__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
