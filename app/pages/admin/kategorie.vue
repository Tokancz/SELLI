<script setup lang="ts">
/** Kategorie služeb na úvodní stránce (blok „S čím vám pomůžeme“): přepínač Zobrazit na webu. */
import type { AdminServiceCategory } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Kategorie služeb' })

const { handleError, toast } = useAdmin()
const { data: list } = await useFetch<AdminServiceCategory[]>('/api/admin/categories', { default: () => [] })

async function toggle(cat: AdminServiceCategory, visible: boolean) {
  const before = cat.visible
  cat.visible = visible
  try {
    await $fetch(`/api/admin/categories/${cat.id}`, { method: 'PUT', body: { visible } })
    toast.success(visible ? `${cat.title}: zobrazeno na webu` : `${cat.title}: skryto z webu`)
  } catch (error) {
    cat.visible = before
    await handleError(error, 'Změnu se nepodařilo uložit.')
  }
}
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text">
        <h1>Kategorie služeb</h1>
        <span class="muted">Které služby se ukážou na úvodní stránce v bloku „S čím vám pomůžeme“. Změna platí hned.</span>
      </div>
    </div>

    <section class="adm-panel">
      <h2 class="sr-only">Seznam kategorií</h2>
      <ul class="cats">
        <li v-for="c in list" :key="c.id" class="cat">
          <div class="cat__text">
            <b :id="`cat-${c.id}`">{{ c.title }}</b>
            <span :id="`cat-${c.id}-desc`" class="adm-sub">{{ c.description }}</span>
          </div>
          <div class="cat__switch">
            <span class="adm-sub" aria-hidden="true">{{ c.visible ? 'Na webu' : 'Skryto' }}</span>
            <BaseSwitch :model-value="c.visible" :label="`Zobrazit na webu: ${c.title}`" :describedby="`cat-${c.id}-desc`" @update:model-value="toggle(c, $event)" />
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.cats {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cat {
  display: flex;
  gap: 20px;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
}

.cat + .cat {
  border-top: 1px solid var(--color-line-soft);
}

.cat__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 60ch;
}

.cat__switch {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}
</style>
