<script setup lang="ts">
/** Jednoduchý editor aktuality: titulek, text (odstavce oddělené prázdným řádkem), datum, zveřejnit. */
import type { AdminNewsItem } from '#shared/types/admin'
import { newsParagraphs } from '#shared/types/news'
import { validateNewsForm, type NewsForm, type NewsFormField } from '#shared/utils/adminForms'
import { hasErrors, type FormErrors } from '#shared/utils/validation'

const props = defineProps<{ item?: AdminNewsItem | null }>()
const emit = defineEmits<{ saved: [] }>()
const { handleError, toast } = useAdmin()

const today = () => isoToPragueLocal(new Date().toISOString()).date
const toForm = (n?: AdminNewsItem | null): NewsForm => ({
  title: n?.title ?? '',
  body: n?.body ?? '',
  date: n?.publishedAt ? isoToPragueLocal(n.publishedAt).date : today(),
  published: n?.published ?? false,
})

const form = reactive<NewsForm>(toForm(props.item))
const saved = ref(JSON.stringify(form))
const dirty = computed(() => JSON.stringify(form) !== saved.value)
const errors = ref<FormErrors<NewsFormField>>({})
const attempted = ref(false)
const saving = ref(false)
const summary = ref<{ focus: () => void } | null>(null)
const preview = computed(() => newsParagraphs(form.body))

watch(form, () => {
  if (attempted.value) errors.value = validateNewsForm(form)
})

const summaryItems = computed(() =>
  (['title', 'body', 'date'] as NewsFormField[]).filter((f) => errors.value[f]).map((f) => ({ id: `n-${f}`, error: errors.value[f]! })),
)

async function save() {
  attempted.value = true
  errors.value = validateNewsForm(form)
  if (hasErrors(errors.value)) {
    await nextTick()
    summary.value?.focus()
    return
  }
  saving.value = true
  try {
    if (props.item) {
      await $fetch(`/api/admin/news/${props.item.id}`, { method: 'PUT', body: form })
      saved.value = JSON.stringify(form)
      toast.success(form.published && !props.item.published ? 'Aktualita zveřejněna' : 'Změny uloženy')
      emit('saved')
    } else {
      const { id } = await $fetch<{ id: number }>('/api/admin/news', { method: 'POST', body: form })
      saved.value = JSON.stringify(form)
      toast.success(form.published ? 'Aktualita zveřejněna' : 'Aktualita uložena jako koncept')
      await navigateTo(`/admin/aktuality/${id}`, { replace: true })
    }
    attempted.value = false
  } catch (error) {
    const fieldErrors = await handleError<NewsFormField>(error, 'Aktualitu se nepodařilo uložit.')
    if (fieldErrors) errors.value = fieldErrors
  } finally {
    saving.value = false
  }
}

onBeforeRouteLeave(() => {
  if (dirty.value && !window.confirm('Máte neuložené změny. Opravdu odejít bez uložení?')) return false
})
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text">
        <nav aria-label="Drobečková navigace" class="adm-crumbs">
          <NuxtLink to="/admin/aktuality">Aktuality</NuxtLink> / {{ item ? 'Upravit' : 'Nová aktualita' }}
        </nav>
        <h1>{{ item ? item.title : 'Nová aktualita' }}</h1>
      </div>
    </div>

    <ErrorSummary v-if="summaryItems.length" ref="summary" :errors="summaryItems" />

    <form class="editor" novalidate @submit.prevent="save">
      <div class="adm-panel editor__main">
        <FormField v-slot="f" id="n-title" label="Titulek" required :error="errors.title">
          <input :id="f.id" v-model="form.title" type="text" maxlength="200" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>
        <FormField v-slot="f" id="n-body" label="Text" required :error="errors.body" hint="Odstavce oddělte prázdným řádkem.">
          <textarea :id="f.id" v-model="form.body" rows="12" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>
      </div>

      <div class="editor__side">
        <section class="adm-panel side" aria-labelledby="h-pub">
          <h2 id="h-pub" class="side__title">Zveřejnění</h2>
          <div class="switch-row">
            <span>Zveřejnit na webu</span>
            <BaseSwitch v-model="form.published" label="Zveřejnit na webu" describedby="n-vis" />
          </div>
          <FormField v-slot="f" id="n-date" label="Datum" required :error="errors.date">
            <input :id="f.id" v-model="form.date" type="date" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <p id="n-vis" class="hint">
            {{ !form.published ? 'Koncept na webu není vidět.' : form.date > today() ? 'Na webu se objeví v den zveřejnění.' : 'Aktualita je vidět na webu.' }}
          </p>
          <BaseButton type="submit" size="lg" block :loading="saving" loading-text="Ukládám…">{{ item ? 'Uložit změny' : 'Uložit aktualitu' }}</BaseButton>
          <a v-if="item?.published" :href="`/aktuality/${item.slug}`" target="_blank" class="preview-link">Zobrazit na webu ↗</a>
        </section>

        <section v-if="preview.length" class="adm-panel side" aria-labelledby="h-prev">
          <h2 id="h-prev" class="side__title">Náhled textu</h2>
          <div class="prose preview">
            <p v-for="(p, i) in preview" :key="i">{{ p }}</p>
          </div>
        </section>
      </div>
    </form>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
}

.editor__main {
  flex: 999 1 520px;
  min-width: 0;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.editor__side {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.side {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.side__title {
  font: 600 1.25rem/1.75rem var(--font-serif);
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.hint {
  font: var(--text-small);
  color: var(--color-muted);
}

.preview-link {
  font-weight: 600;
  text-align: center;
}

.preview {
  font-size: 1rem;
  line-height: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 768px) {
  .editor__main {
    padding: 28px;
  }
}
</style>
