<script setup lang="ts">
/** Tabulka akcí: Nadcházející / Proběhlé / Vše. Akce: Upravit, Duplikovat, Skrýt z webu, Smazat. */
import type { CourseEvent } from '#shared/types/event'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Akce' })

const SCOPES = [
  { key: 'nadchazejici', label: 'Nadcházející' },
  { key: 'probehle', label: 'Proběhlé' },
  { key: 'vse', label: 'Vše' },
] as const

const route = useRoute()
const { handleError, toast } = useAdmin()
const scope = computed(() => SCOPES.find((s) => s.key === route.query.rozsah)?.key ?? 'nadchazejici')
const { data: events, refresh, status } = await useFetch<CourseEvent[]>('/api/admin/events', {
  query: { rozsah: scope },
  default: () => [],
})

const busy = ref<string | null>(null)

async function duplicate(e: CourseEvent) {
  busy.value = `dup-${e.id}`
  try {
    const { id } = await $fetch<{ id: number }>(`/api/admin/events/${e.id}/duplicate`, { method: 'POST' })
    toast.success('Kopie akce vytvořena jako koncept')
    await navigateTo(`/admin/akce/${id}`)
  } catch (error) {
    await handleError(error, 'Akci se nepodařilo duplikovat.')
  } finally {
    busy.value = null
  }
}

async function togglePublished(e: CourseEvent) {
  busy.value = `pub-${e.id}`
  try {
    await $fetch(`/api/admin/events/${e.id}/published`, { method: 'PUT', body: { published: !e.published } })
    toast.success(e.published ? 'Akce skryta z webu' : 'Akce je znovu vidět na webu')
    await refresh()
  } catch (error) {
    await handleError(error, 'Změnu se nepodařilo uložit.')
  } finally {
    busy.value = null
  }
}

const toDelete = ref<CourseEvent | null>(null)
const deleting = ref(false)
async function remove() {
  if (!toDelete.value) return
  deleting.value = true
  try {
    await $fetch(`/api/admin/events/${toDelete.value.id}`, { method: 'DELETE' })
    toast.success('Akce smazána')
    toDelete.value = null
    await refresh()
  } catch (error) {
    await handleError(error, 'Akci se nepodařilo smazat.')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text"><h1>Akce</h1></div>
      <BaseButton to="/admin/akce/nova"><IconPlus :size="18" :stroke-width="2.6" /> Nová akce</BaseButton>
    </div>

    <nav class="adm-tabs" aria-label="Zobrazit akce">
      <BaseButton
        v-for="s in SCOPES"
        :key="s.key"
        :to="{ query: s.key === 'nadchazejici' ? {} : { rozsah: s.key } }"
        size="sm"
        :variant="scope === s.key ? 'primary' : 'quiet'"
        :aria-current="scope === s.key ? 'page' : undefined"
      >
        {{ s.label }}
      </BaseButton>
    </nav>

    <section class="adm-panel" :aria-busy="status === 'pending' ? 'true' : undefined">
      <h2 class="sr-only">{{ SCOPES.find((s) => s.key === scope)?.label }} akce</h2>
      <div v-if="events.length" class="adm-table-wrap">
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
            <tr v-for="e in events" :key="e.id">
              <td class="adm-title-cell">
                <NuxtLink :to="`/admin/akce/${e.id}`">{{ e.title }}</NuxtLink>
                <span class="adm-sub">{{ formatPrice(e.priceCzk) }} · {{ formatPlace(e.place) }}</span>
              </td>
              <td class="num">
                <template v-if="e.start">
                  {{ weekdayShort(e.start) }} {{ formatDate(e.start) }}
                  <span class="adm-sub">{{ formatTimeRange(e.start, e.end) }}</span>
                </template>
                <span v-else class="muted">termín nezadán</span>
              </td>
              <td><AdminTypeTag :type="e.type" /></td>
              <td><AdminOccupancy :taken="e.taken" :capacity="e.capacity" /></td>
              <td><AdminEventStatus :event="e" /></td>
              <td class="actions">
                <div class="row-actions">
                  <BaseButton size="sm" variant="quiet" :to="`/admin/akce/${e.id}`">Upravit<span class="sr-only">: {{ e.title }}</span></BaseButton>
                  <BaseButton size="sm" variant="quiet" :loading="busy === `dup-${e.id}`" loading-text="Kopíruji…" @click="duplicate(e)">
                    Duplikovat<span class="sr-only">: {{ e.title }}</span>
                  </BaseButton>
                  <BaseButton
                    v-if="e.status !== 'koncept'"
                    size="sm"
                    variant="quiet"
                    :loading="busy === `pub-${e.id}`"
                    loading-text="Ukládám…"
                    @click="togglePublished(e)"
                  >
                    {{ e.published ? 'Skrýt z webu' : 'Zobrazit na webu' }}<span class="sr-only">: {{ e.title }}</span>
                  </BaseButton>
                  <BaseButton size="sm" variant="danger" :aria-label="`Smazat: ${e.title}`" @click="toDelete = e">
                    <IconTrash :size="18" />
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="adm-empty">
        {{ scope === 'probehle' ? 'Zatím tu nejsou žádné proběhlé akce.' : 'Žádné nadcházející akce.' }}
        <NuxtLink v-if="scope !== 'probehle'" to="/admin/akce/nova">Vypsat nový termín</NuxtLink>
      </p>
    </section>

    <AdminConfirm
      :open="toDelete !== null"
      title="Smazat akci?"
      confirm-label="Smazat akci"
      :busy="deleting"
      @close="toDelete = null"
      @confirm="remove"
    >
      <p>
        Akce <b>{{ toDelete?.title }}</b> se smaže natrvalo<template v-if="toDelete?.taken">
          i s rezervacemi ({{ toDelete && formatPersons(toDelete.taken) }})</template>. Tento krok nejde vrátit.
      </p>
      <p v-if="toDelete?.taken" class="muted">
        Pokud se akce jen nekoná, nastavte jí raději v editoru stav „Zrušeno“. Rezervace zůstanou dohledatelné.
      </p>
    </AdminConfirm>
  </div>
</template>

<style scoped>
.row-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.row-actions > * {
  flex: none;
}

.adm-title-cell {
  min-width: 260px;
}
</style>
