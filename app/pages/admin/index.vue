<script setup lang="ts">
/** Přehled administrace (návrh AdminPrehled): dlaždice, nejbližší akce, nové rezervace k potvrzení. */
import type { AdminOverview, AdminReservation } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Přehled' })

const { user } = useUserSession()
const { handleError, refreshCounts, toast } = useAdmin()
const { data, refresh } = await useFetch<AdminOverview>('/api/admin/overview')

const today = computed(() => {
  const s = new Intl.DateTimeFormat('cs-CZ', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
  return s.charAt(0).toUpperCase() + s.slice(1)
})

/** „Dobrý den, pane Illési“ by vyžadovalo 5. pád a rod – bezpečnější je oslovení jménem. */
const greeting = computed(() => `Dobrý den${user.value?.name ? `, ${user.value.name}` : ''}`)

function daysUntil(iso: string): string {
  const toDay = (d: string) => Date.UTC(...(isoToPragueLocal(d).date.split('-').map(Number) as [number, number, number]))
  const days = Math.round((toDay(iso) - toDay(new Date().toISOString())) / 86400000)
  if (days <= 0) return 'dnes'
  if (days === 1) return 'zítra'
  return `za ${days} ${plural(days, 'den', 'dny', 'dní')}`
}

function shortTitle(title: string) {
  return title.replace(/^ÚČTO:\s*/, '').replace(/^./, (c) => c.toUpperCase())
}

function when(iso: string): string {
  const d = isoToPragueLocal(iso).date
  const now = new Date()
  const today = isoToPragueLocal(now.toISOString()).date
  const yesterday = isoToPragueLocal(new Date(now.getTime() - 86400000).toISOString()).date
  if (d === today) return `dnes ${formatTime(iso)}`
  if (d === yesterday) return `včera ${formatTime(iso)}`
  return `${formatDate(iso, false)} ${formatTime(iso)}`
}

const confirming = ref<number | null>(null)
async function confirm(r: AdminReservation) {
  confirming.value = r.id
  try {
    await $fetch(`/api/admin/reservations/${r.id}/status`, { method: 'PUT', body: { status: 'potvrzena' } })
    toast.success(`Rezervace ${r.number} potvrzena`)
    await Promise.all([refresh(), refreshCounts()])
  } catch (error) {
    await handleError(error, 'Rezervaci se nepodařilo potvrdit. Zkuste to znovu.')
  } finally {
    confirming.value = null
  }
}
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text">
        <h1>{{ greeting }}</h1>
        <span class="muted">{{ today }}</span>
      </div>
      <BaseButton to="/admin/akce/nova"><IconPlus :size="18" :stroke-width="2.6" /> Nová akce</BaseButton>
    </div>

    <template v-if="data">
      <div class="tiles">
        <div class="tile">
          <span class="tile__label">Nejbližší akce</span>
          <template v-if="data.nextEvent?.start">
            <NuxtLink :to="`/admin/akce/${data.nextEvent.id}`" class="tile__value tile__value--text">
              {{ formatDate(data.nextEvent.start, false) }}, {{ shortTitle(data.nextEvent.title) }}
            </NuxtLink>
            <span class="tile__sub">{{ daysUntil(data.nextEvent.start) }}</span>
          </template>
          <template v-else>
            <b class="tile__value tile__value--text">Žádná vypsaná</b>
            <NuxtLink to="/admin/akce/nova" class="tile__sub">Vypsat termín</NuxtLink>
          </template>
        </div>
        <div class="tile">
          <span class="tile__label">Nové rezervace</span>
          <b class="tile__value" :class="{ 'is-warning': data.newReservationsCount > 0 }">{{ data.newReservationsCount }}</b>
          <span class="tile__sub">{{ data.newReservationsCount ? 'čekají na potvrzení' : 'vše vyřízeno' }}</span>
        </div>
        <div class="tile">
          <span class="tile__label">Obsazenost vypsaných akcí</span>
          <b class="tile__value">{{ data.occupancy.taken }} / {{ data.occupancy.capacity }}</b>
          <span class="tile__sub">míst rezervováno</span>
        </div>
      </div>

      <section class="adm-panel" aria-labelledby="h-upcoming">
        <div class="adm-panel__head">
          <h2 id="h-upcoming">Nejbližší akce</h2>
          <NuxtLink to="/admin/akce" class="strong-link">Všechny akce</NuxtLink>
        </div>
        <div v-if="data.upcoming.length" class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th scope="col">Akce</th>
                <th scope="col">Datum</th>
                <th scope="col">Typ</th>
                <th scope="col">Obsazenost</th>
                <th scope="col">Stav</th>
                <th scope="col"><span class="sr-only">Úpravy</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in data.upcoming" :key="e.id">
                <td class="adm-title-cell">{{ e.title }}</td>
                <td class="num">{{ e.start ? `${weekdayShort(e.start)} ${formatDate(e.start)}` : 'termín nezadán' }}</td>
                <td><AdminTypeTag :type="e.type" /></td>
                <td><AdminOccupancy :taken="e.taken" :capacity="e.capacity" /></td>
                <td><AdminEventStatus :event="e" /></td>
                <td class="actions">
                  <NuxtLink :to="`/admin/akce/${e.id}`" class="strong-link">Upravit<span class="sr-only">: {{ e.title }}</span></NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="adm-empty">Žádné nadcházející akce. <NuxtLink to="/admin/akce/nova">Vypsat nový termín</NuxtLink></p>
      </section>

      <section class="adm-panel" aria-labelledby="h-new">
        <div class="adm-panel__head">
          <h2 id="h-new">Nové rezervace</h2>
          <NuxtLink to="/admin/rezervace?stav=nova" class="strong-link">Všechny rezervace</NuxtLink>
        </div>
        <ul v-if="data.newReservations.length" class="res-list">
          <li v-for="r in data.newReservations" :key="r.id" class="res">
            <div class="res__who">
              <b>{{ r.name ?? 'Osobní údaje smazány' }}<template v-if="r.company">, {{ r.company }}</template></b>
              <span class="adm-sub">{{ shortTitle(r.eventTitle) }}, {{ formatPersons(r.persons) }}</span>
            </div>
            <span class="adm-sub">{{ when(r.createdAt) }}</span>
            <AdminReservationStatus :status="r.status" />
            <BaseButton size="sm" :loading="confirming === r.id" loading-text="Potvrzuji…" @click="confirm(r)">
              Potvrdit<span class="sr-only"> rezervaci {{ r.name }}</span>
            </BaseButton>
          </li>
        </ul>
        <p v-else class="adm-empty">Žádné nové rezervace. Všechno je vyřízené.</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.tile {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-button);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tile__label {
  color: var(--color-muted);
}

.tile__value {
  font: 600 1.875rem/2.25rem var(--font-serif);
  color: var(--color-ink);
}

.tile__value.is-warning {
  color: var(--color-warning);
}

.tile__value--text {
  font-size: 1.375rem;
  line-height: 1.875rem;
  text-decoration: none;
}

a.tile__value--text:hover {
  text-decoration: underline;
}

.tile__sub {
  font-size: 0.9375rem;
  color: var(--color-muted);
}

.strong-link {
  font-weight: 600;
}

.res-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.res {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  align-items: center;
  padding: 14px 20px;
  border-top: 1px solid var(--color-line-soft);
}

.res__who {
  flex: 1 1 260px;
  display: flex;
  flex-direction: column;
}
</style>
