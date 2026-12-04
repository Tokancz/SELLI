<script setup lang="ts">
/** Seznam aktualit */
import type { AdminNewsItem } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Aktuality' })

const { handleError, toast } = useAdmin()
const { data: list, refresh } = await useFetch<AdminNewsItem[]>('/api/admin/news', { default: () => [] })

function state(n: AdminNewsItem) {
  if (!n.published) return { label: 'Koncept', tone: 'neutral' }
  if (n.publishedAt && n.publishedAt > new Date().toISOString()) return { label: 'Naplánováno', tone: 'blue' }
  return { label: 'Zveřejněno', tone: 'green' }
}

const toDelete = ref<AdminNewsItem | null>(null)
const busy = ref(false)
async function remove() {
  if (!toDelete.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/news/${toDelete.value.id}`, { method: 'DELETE' })
    toast.success('Aktualita smazána')
    toDelete.value = null
    await refresh()
  } catch (error) {
    await handleError(error, 'Aktualitu se nepodařilo smazat.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text"><h1>Aktuality</h1></div>
      <BaseButton to="/admin/aktuality/nova"><IconPlus :size="18" :stroke-width="2.6" /> Nová aktualita</BaseButton>
    </div>

    <section class="adm-panel">
      <h2 class="sr-only">Seznam aktualit</h2>
      <div v-if="list.length" class="adm-table-wrap">
        <table class="adm-table">
          <thead>
            <tr>
              <th scope="col">Titulek</th>
              <th scope="col">Datum</th>
              <th scope="col">Stav</th>
              <th scope="col"><span class="sr-only">Úpravy</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="n in list" :key="n.id">
              <td class="adm-title-cell">
                <NuxtLink :to="`/admin/aktuality/${n.id}`">{{ n.title }}</NuxtLink>
                <span class="adm-sub">{{ n.body.slice(0, 120) }}{{ n.body.length > 120 ? '…' : '' }}</span>
              </td>
              <td class="num">{{ n.publishedAt ? formatDate(n.publishedAt) : '–' }}</td>
              <td><span class="adm-tag" :class="`adm-tag--${state(n).tone}`">{{ state(n).label }}</span></td>
              <td class="actions">
                <div class="row-actions">
                  <BaseButton size="sm" variant="quiet" :to="`/admin/aktuality/${n.id}`">Upravit<span class="sr-only">: {{ n.title }}</span></BaseButton>
                  <BaseButton size="sm" variant="danger" :aria-label="`Smazat: ${n.title}`" @click="toDelete = n"><IconTrash :size="18" /></BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="adm-empty">Zatím žádné aktuality. <NuxtLink to="/admin/aktuality/nova">Napsat první</NuxtLink></p>
    </section>

    <AdminConfirm :open="toDelete !== null" title="Smazat aktualitu?" confirm-label="Smazat aktualitu" :busy="busy" @close="toDelete = null" @confirm="remove">
      <p>Aktualita <b>{{ toDelete?.title }}</b> zmizí z webu a smaže se natrvalo.</p>
    </AdminConfirm>
  </div>
</template>

<style scoped>
.adm-title-cell {
  min-width: 320px;
}

.row-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.row-actions > * {
  flex: none;
}
</style>
