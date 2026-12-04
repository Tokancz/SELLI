<script setup lang="ts">
/** Rezervace napříč akcemi: filtr podle stavu, druhu a hledání, změna stavu, export CSV, smazání osobních údajů. */
import { RESERVATION_KINDS, RESERVATION_STATUSES, type AdminReservation, type ReservationStatus } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Rezervace' })

const route = useRoute()
const router = useRouter()
const { handleError, toast, changeReservationStatus } = useAdmin()

const filter = reactive({
  stav: typeof route.query.stav === 'string' ? route.query.stav : '',
  druh: typeof route.query.druh === 'string' ? route.query.druh : '',
  q: typeof route.query.q === 'string' ? route.query.q : '',
})
const query = computed(() => Object.fromEntries(Object.entries(filter).filter(([, v]) => v)))

const { data: list, refresh, status } = await useFetch<AdminReservation[]>('/api/admin/reservations', {
  query,
  default: () => [],
  watch: false,
})

let timer: ReturnType<typeof setTimeout> | undefined
watch(
  () => ({ ...filter }),
  (now, before) => {
    clearTimeout(timer)
    // při psaní do hledání počkáme, než uživatel dopíše
    timer = setTimeout(
      () => {
        router.replace({ query: query.value })
        refresh()
      },
      now.q !== before.q ? 350 : 0,
    )
  },
)

const exportHref = computed(() => {
  const params = new URLSearchParams(query.value as Record<string, string>).toString()
  return `/api/admin/reservations/export.csv${params ? `?${params}` : ''}`
})

const totalPersons = computed(() =>
  list.value.filter((r) => r.kind === 'rezervace' && r.status !== 'zrusena').reduce((s, r) => s + r.persons, 0),
)

async function changeStatus(r: AdminReservation, next: ReservationStatus) {
  const updated = await changeReservationStatus(r, next)
  if (updated) Object.assign(r, updated)
  else await refresh()
}

const toAnonymize = ref<AdminReservation | null>(null)
const busy = ref(false)
async function anonymize() {
  if (!toAnonymize.value) return
  busy.value = true
  try {
    const updated = await $fetch<AdminReservation>(`/api/admin/reservations/${toAnonymize.value.id}/personal-data`, { method: 'DELETE' })
    Object.assign(toAnonymize.value, updated)
    toast.success('Osobní údaje smazány')
    toAnonymize.value = null
  } catch (error) {
    await handleError(error, 'Osobní údaje se nepodařilo smazat.')
  } finally {
    busy.value = false
  }
}

const expanded = ref<number | null>(null)
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text"><h1>Rezervace</h1></div>
      <BaseButton variant="quiet" :href="exportHref" download>Export CSV</BaseButton>
    </div>

    <form class="filters" role="search" @submit.prevent>
      <FormField v-slot="f" id="f-q" label="Hledat" class="filters__q">
        <input :id="f.id" v-model="filter.q" type="search" placeholder="Jméno, e-mail, firma nebo číslo" />
      </FormField>
      <FormField v-slot="f" id="f-stav" label="Stav">
        <select :id="f.id" v-model="filter.stav">
          <option value="">Všechny</option>
          <option v-for="(label, key) in RESERVATION_STATUSES" :key="key" :value="key">{{ label }}</option>
        </select>
      </FormField>
      <FormField v-slot="f" id="f-druh" label="Druh">
        <select :id="f.id" v-model="filter.druh">
          <option value="">Rezervace i zájemci</option>
          <option v-for="(label, key) in RESERVATION_KINDS" :key="key" :value="key">{{ label }}</option>
        </select>
      </FormField>
    </form>

    <section class="adm-panel" :aria-busy="status === 'pending' ? 'true' : undefined" aria-labelledby="h-list">
      <div class="adm-panel__head">
        <h2 id="h-list">{{ list.length }} {{ plural(list.length, 'záznam', 'záznamy', 'záznamů') }}</h2>
        <span class="muted">{{ formatPersons(totalPersons) }} v platných rezervacích</span>
      </div>
      <div v-if="list.length" class="adm-table-wrap">
        <table class="adm-table">
          <thead>
            <tr>
              <th scope="col">Účastník</th>
              <th scope="col">Akce</th>
              <th scope="col">Osob</th>
              <th scope="col">Přijato</th>
              <th scope="col">Stav</th>
              <th scope="col"><span class="sr-only">Další</span></th>
            </tr>
          </thead>
          <tbody>
            <template v-for="r in list" :key="r.id">
              <tr>
                <td class="who">
                  <b :class="{ muted: !r.name }">{{ r.name ?? 'Osobní údaje smazány' }}</b>
                  <span class="adm-sub">
                    č. {{ r.number }}<template v-if="r.company"> · {{ r.company }}</template>
                    <template v-if="r.kind === 'zajem'"> · <span class="adm-tag adm-tag--blue">Zájem o další termín</span></template>
                  </span>
                </td>
                <td>
                  <NuxtLink :to="`/admin/akce/${r.eventId}`">{{ r.eventTitle }}</NuxtLink>
                  <span v-if="r.eventStart" class="adm-sub">{{ formatDate(r.eventStart) }}</span>
                </td>
                <td class="num">{{ r.kind === 'zajem' ? '–' : r.persons }}</td>
                <td class="num">{{ formatDate(r.createdAt) }} <span class="adm-sub">{{ formatTime(r.createdAt) }}</span></td>
                <td>
                  <label :for="`st-${r.id}`" class="sr-only">Stav rezervace {{ r.number }}</label>
                  <select :id="`st-${r.id}`" class="adm-select" :value="r.status" @change="changeStatus(r, ($event.target as HTMLSelectElement).value as ReservationStatus)">
                    <option v-for="(label, key) in RESERVATION_STATUSES" :key="key" :value="key">{{ label }}</option>
                  </select>
                </td>
                <td class="actions">
                  <BaseButton
                    size="sm"
                    variant="quiet"
                    :aria-expanded="expanded === r.id ? 'true' : 'false'"
                    :aria-controls="`detail-${r.id}`"
                    @click="expanded = expanded === r.id ? null : r.id"
                  >
                    {{ expanded === r.id ? 'Skrýt' : 'Detail' }}<span class="sr-only"> rezervace {{ r.number }}</span>
                  </BaseButton>
                </td>
              </tr>
              <tr v-if="expanded === r.id" :id="`detail-${r.id}`" class="detail-row">
                <td colspan="6">
                  <dl class="detail">
                    <template v-if="r.email"><dt>E-mail</dt><dd><a :href="`mailto:${r.email}`">{{ r.email }}</a></dd></template>
                    <template v-if="r.phone"><dt>Telefon</dt><dd><a :href="`tel:${r.phone}`">{{ r.phone }}</a></dd></template>
                    <template v-if="r.billing">
                      <dt>Fakturace (z ARES)</dt>
                      <dd>{{ r.billing.name }}, {{ r.billing.address }}<br />IČO {{ r.billing.ico }}<template v-if="r.billing.dic">, DIČ {{ r.billing.dic }}</template></dd>
                    </template>
                    <template v-else-if="r.ico"><dt>IČO</dt><dd>{{ r.ico }} <span class="muted">(v ARES nedohledáno)</span></dd></template>
                    <template v-if="r.note"><dt>Poznámka</dt><dd class="pre">{{ r.note }}</dd></template>
                    <template v-if="r.kind === 'rezervace'">
                      <dt>Potvrzení e-mailem</dt>
                      <dd>{{ r.confirmationSentAt ? `odesláno ${formatDate(r.confirmationSentAt)} ${formatTime(r.confirmationSentAt)}` : 'zatím ne (odejde při změně na Potvrzená)' }}</dd>
                    </template>
                    <dt>Novinky e-mailem</dt><dd>{{ r.newsletter ? 'ano, souhlas udělen' : 'ne' }}</dd>
                    <template v-if="r.personalDataDeletedAt"><dt>Osobní údaje</dt><dd>smazány {{ formatDate(r.personalDataDeletedAt) }}</dd></template>
                  </dl>
                  <BaseButton v-if="!r.personalDataDeletedAt" size="sm" variant="danger" @click="toAnonymize = r">
                    <IconTrash :size="18" /> Smazat osobní údaje
                  </BaseButton>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
      <p v-else class="adm-empty">Žádné rezervace{{ Object.keys(query).length ? ' neodpovídají filtru' : '' }}.</p>
    </section>

    <AdminConfirm :open="toAnonymize !== null" title="Smazat osobní údaje?" confirm-label="Smazat údaje" :busy="busy" @close="toAnonymize = null" @confirm="anonymize">
      <p>
        U rezervace <b>{{ toAnonymize?.number }}</b> ({{ toAnonymize?.name }}) se smaže jméno, e-mail, telefon, firma,
        fakturační údaje a poznámka. Počet obsazených míst zůstane.
      </p>
      <p class="muted">Tento krok nejde vrátit. Pokud potřebujete vystavit fakturu, udělejte to předem.</p>
    </AdminConfirm>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px 16px;
}

.who {
  min-width: 220px;
}

.detail-row td {
  background: var(--color-paper);
}

.detail {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 6px 20px;
  margin: 0 0 16px;
}

.detail dt {
  font-weight: 600;
  color: var(--color-muted);
}

.detail dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.pre {
  white-space: pre-line;
}

@media (min-width: 768px) {
  .filters {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
  }
}
</style>
