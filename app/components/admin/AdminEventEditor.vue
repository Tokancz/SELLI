<script setup lang="ts">
/**
 * Editor akce (návrh AdminEditor): vlevo údaje o akci, vpravo zveřejnění a rezervace.
 * Bez `detail` slouží k založení nové akce.
 */
import { RESERVATION_STATUSES, type AdminEventDetail, type AdminReservation, type ReservationStatus } from '#shared/types/admin'
import { EVENT_STATUSES, EVENT_TYPES, freeSeats, type CourseEvent } from '#shared/types/event'
import { emptyEventForm, eventToForm, validateEventForm, type EventForm, type EventFormField } from '#shared/utils/adminForms'
import { hasErrors, type FormErrors } from '#shared/utils/validation'

const props = defineProps<{ detail?: AdminEventDetail | null }>()
const emit = defineEmits<{ saved: [event: CourseEvent]; changed: [] }>()

const { handleError, toast, refreshCounts } = useAdmin()
const isNew = computed(() => !props.detail)
const current = computed(() => props.detail?.event ?? null)

const form = reactive<EventForm>(props.detail ? eventToForm(props.detail.event) : emptyEventForm())
const saved = ref(JSON.stringify(form))
const dirty = computed(() => JSON.stringify(form) !== saved.value)

watch(
  () => props.detail?.event,
  (e) => {
    if (!e) return
    Object.assign(form, eventToForm(e))
    saved.value = JSON.stringify(form)
  },
)

// Pro netechnické správce: volba stavu rovnou přepne i viditelnost na webu
watch(
  () => form.status,
  (status, before) => {
    if (status === before) return
    if (status === 'zverejneno') form.published = true
    if (status === 'koncept') form.published = false
  },
)

const errors = ref<FormErrors<EventFormField>>({})
const attempted = ref(false)
const saving = ref(false)
const summary = ref<{ focus: () => void } | null>(null)
const taken = computed(() => current.value?.taken ?? 0)

watch(form, () => {
  if (attempted.value) errors.value = validateEventForm(form, taken.value)
})

const ORDER: EventFormField[] = ['title', 'type', 'lecturer', 'date', 'from', 'to', 'place', 'price', 'capacity', 'perex', 'program', 'audience', 'status']
const summaryItems = computed(() =>
  ORDER.filter((f) => errors.value[f]).map((f) => ({ id: `e-${f}`, error: errors.value[f]! })),
)

const capacityHint = computed(() => {
  if (!current.value) return undefined
  const free = Math.max(0, Number(form.capacity) - taken.value)
  return Number.isFinite(free) ? `Obsazeno ${taken.value}, ${plural(free, 'volné', 'volná', 'volných')} ${free}.` : undefined
})

const visibility = computed(() => {
  if (form.status === 'koncept') return 'Koncept na webu není vidět.'
  if (!form.published) return 'Akce je skrytá, na webu ji nikdo neuvidí.'
  if (form.status === 'zruseno') return 'Na webu zmizí z výpisu. Na starém odkazu se ukáže, že se akce nekoná.'
  if (form.status === 'probehlo') return 'Na webu zmizí z výpisu. Na starém odkazu se ukáže, že akce proběhla.'
  return 'Akce bude vidět ve výpisu termínů a půjde na ni rezervovat.'
})

async function save() {
  if (saving.value) return
  attempted.value = true
  errors.value = validateEventForm(form, taken.value)
  if (hasErrors(errors.value)) {
    await nextTick()
    summary.value?.focus()
    return
  }
  saving.value = true
  try {
    if (isNew.value) {
      const { id } = await $fetch<{ id: number }>('/api/admin/events', { method: 'POST', body: form })
      saved.value = JSON.stringify(form)
      toast.success(form.published && form.status === 'zverejneno' ? 'Akce zveřejněna' : 'Akce uložena')
      await navigateTo(`/admin/akce/${id}`, { replace: true })
    } else {
      const result = await $fetch<{ event: CourseEvent; justPublished: boolean }>(`/api/admin/events/${current.value!.id}`, {
        method: 'PUT',
        body: form,
      })
      saved.value = JSON.stringify(eventToForm(result.event))
      Object.assign(form, eventToForm(result.event))
      toast.success(result.justPublished ? 'Akce zveřejněna' : 'Změny uloženy')
      emit('saved', result.event)
    }
    attempted.value = false
  } catch (error) {
    const fieldErrors = await handleError<EventFormField>(error, 'Změny se nepodařilo uložit. Zkuste to znovu.')
    if (fieldErrors) {
      errors.value = fieldErrors
      await nextTick()
      summary.value?.focus()
    }
  } finally {
    saving.value = false
  }
}

/* ---------- Akce v hlavičce ---------- */

const busy = ref<string | null>(null)
async function duplicate() {
  busy.value = 'dup'
  try {
    const { id } = await $fetch<{ id: number }>(`/api/admin/events/${current.value!.id}/duplicate`, { method: 'POST' })
    toast.success('Kopie akce vytvořena jako koncept')
    await navigateTo(`/admin/akce/${id}`)
  } catch (error) {
    await handleError(error, 'Akci se nepodařilo duplikovat.')
  } finally {
    busy.value = null
  }
}

async function togglePublished() {
  busy.value = 'pub'
  try {
    const e = await $fetch<CourseEvent>(`/api/admin/events/${current.value!.id}/published`, {
      method: 'PUT',
      body: { published: !current.value!.published },
    })
    form.published = e.published
    saved.value = JSON.stringify({ ...JSON.parse(saved.value), published: e.published })
    toast.success(e.published ? 'Akce je znovu vidět na webu' : 'Akce skryta z webu')
    emit('changed')
  } catch (error) {
    await handleError(error, 'Změnu se nepodařilo uložit.')
  } finally {
    busy.value = null
  }
}

const confirmDelete = ref(false)
async function remove() {
  busy.value = 'del'
  try {
    await $fetch(`/api/admin/events/${current.value!.id}`, { method: 'DELETE' })
    saved.value = JSON.stringify(form)
    confirmDelete.value = false
    toast.success('Akce smazána')
    await navigateTo('/admin/akce')
  } catch (error) {
    await handleError(error, 'Akci se nepodařilo smazat.')
  } finally {
    busy.value = null
  }
}

/* ---------- Rezervace ---------- */

const reservations = computed(() => props.detail?.reservations ?? [])
const bookings = computed(() => reservations.value.filter((r) => r.kind === 'rezervace'))
const interests = computed(() => reservations.value.filter((r) => r.kind === 'zajem'))

async function changeStatus(r: AdminReservation, status: ReservationStatus) {
  try {
    await $fetch(`/api/admin/reservations/${r.id}/status`, { method: 'PUT', body: { status } })
    toast.success(`Rezervace ${r.number}: ${RESERVATION_STATUSES[status].toLowerCase()}`)
    emit('changed')
    refreshCounts()
  } catch (error) {
    await handleError(error, 'Stav rezervace se nepodařilo změnit.')
    emit('changed')
  }
}

const toAnonymize = ref<AdminReservation | null>(null)
async function anonymize() {
  if (!toAnonymize.value) return
  busy.value = 'anon'
  try {
    await $fetch(`/api/admin/reservations/${toAnonymize.value.id}/personal-data`, { method: 'DELETE' })
    toast.success('Osobní údaje smazány')
    toAnonymize.value = null
    emit('changed')
  } catch (error) {
    await handleError(error, 'Osobní údaje se nepodařilo smazat.')
  } finally {
    busy.value = null
  }
}

/* ---------- Neuložené změny ---------- */

onBeforeRouteLeave(() => {
  if (dirty.value && !window.confirm('Máte neuložené změny. Opravdu odejít bez uložení?')) return false
})
function beforeUnload(e: BeforeUnloadEvent) {
  if (dirty.value) e.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', beforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))
</script>

<template>
  <div class="adm-page">
    <div class="adm-head">
      <div class="adm-head__text">
        <nav aria-label="Drobečková navigace" class="adm-crumbs">
          <NuxtLink to="/admin/akce">Akce</NuxtLink> / {{ isNew ? 'Nová akce' : 'Upravit akci' }}
        </nav>
        <div class="title-row">
          <h1>{{ isNew ? 'Nová akce' : current!.title }}</h1>
          <AdminEventStatus v-if="current" :event="current" />
        </div>
      </div>
      <div v-if="current" class="adm-head__actions">
        <BaseButton size="sm" variant="quiet" :loading="busy === 'dup'" loading-text="Kopíruji…" @click="duplicate">Duplikovat</BaseButton>
        <BaseButton
          v-if="current.status !== 'koncept'"
          size="sm"
          variant="quiet"
          :loading="busy === 'pub'"
          loading-text="Ukládám…"
          @click="togglePublished"
        >
          {{ current.published ? 'Skrýt z webu' : 'Zobrazit na webu' }}
        </BaseButton>
        <BaseButton size="sm" variant="danger" @click="confirmDelete = true">Smazat</BaseButton>
      </div>
    </div>

    <ErrorSummary v-if="summaryItems.length" ref="summary" :errors="summaryItems" />

    <form id="event-form" class="editor" novalidate @submit.prevent="save">
      <div class="editor__main adm-panel">
        <h2 class="editor__h2">Údaje o akci</h2>
        <div class="grid">
          <FormField v-slot="f" id="e-title" label="Název" required :error="errors.title" class="span-2"
            :hint="form.title.length > 100 ? `${form.title.length} / 120 znaků` : undefined">
            <input :id="f.id" v-model="form.title" type="text" maxlength="160" required :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <FormField v-slot="f" id="e-type" label="Typ" required :error="errors.type">
            <select :id="f.id" v-model="form.type" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              <option v-for="(t, key) in EVENT_TYPES" :key="key" :value="key">{{ t.label }}</option>
            </select>
          </FormField>
          <FormField v-slot="f" id="e-lecturer" label="Lektor" :error="errors.lecturer">
            <input :id="f.id" v-model="form.lecturer" type="text" maxlength="120" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <FormField v-slot="f" id="e-date" label="Datum" :required="form.status !== 'koncept'" :error="errors.date"
            :hint="form.status === 'koncept' ? 'U konceptu můžete datum zatím vynechat.' : undefined">
            <input :id="f.id" v-model="form.date" type="date" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <div class="times">
            <FormField v-slot="f" id="e-from" label="Od" :required="!!form.date" :error="errors.from">
              <input :id="f.id" v-model="form.from" type="time" step="300" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
            </FormField>
            <FormField v-slot="f" id="e-to" label="Do" :required="!!form.date" :error="errors.to">
              <input :id="f.id" v-model="form.to" type="time" step="300" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
            </FormField>
          </div>

          <fieldset class="choice span-2">
            <legend class="choice__legend">Místo *</legend>
            <div class="choice__options">
              <label class="choice__option"><input v-model="form.online" type="radio" name="e-online" :value="true" /> Online</label>
              <label class="choice__option"><input v-model="form.online" type="radio" name="e-online" :value="false" /> Na místě</label>
            </div>
            <span v-if="form.online" class="hint">U online akce se odkaz posílá účastníkům e-mailem.</span>
          </fieldset>
          <FormField v-if="!form.online" v-slot="f" id="e-place" label="Adresa" required :error="errors.place" class="span-2">
            <input :id="f.id" v-model="form.place" type="text" maxlength="200" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>

          <FormField v-slot="f" id="e-price" label="Cena za osobu (Kč)" :error="errors.price" hint="Prázdné = na webu „Cena na dotaz“, 0 = „Zdarma“.">
            <input :id="f.id" v-model="form.price" type="text" inputmode="numeric" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <FormField v-slot="f" id="e-capacity" label="Kapacita (míst)" required :error="errors.capacity" :hint="capacityHint">
            <input :id="f.id" v-model.number="form.capacity" type="number" min="1" max="500" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>

          <FormField v-slot="f" id="e-perex" label="Krátký popis" :error="errors.perex" class="span-2" hint="Zobrazí se ve výpisu termínů pod názvem.">
            <textarea :id="f.id" v-model="form.perex" rows="2" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <FormField v-slot="f" id="e-program" label="Program a témata (každé téma na nový řádek)" :error="errors.program" class="span-2">
            <textarea :id="f.id" v-model="form.program" rows="5" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
          <FormField v-slot="f" id="e-audience" label="Pro koho je akce" :error="errors.audience" class="span-2">
            <textarea :id="f.id" v-model="form.audience" rows="2" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>
        </div>
      </div>

      <div class="editor__side">
        <section class="adm-panel side" aria-labelledby="h-publish">
          <h2 id="h-publish" class="editor__h3">Zveřejnění</h2>
          <div class="switch-row">
            <span id="e-published-label">Zobrazit na webu</span>
            <BaseSwitch v-model="form.published" label="Zobrazit na webu" describedby="e-visibility" />
          </div>
          <FormField v-slot="f" id="e-status" label="Stav" required :error="errors.status">
            <select :id="f.id" v-model="form.status" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              <option v-for="(label, key) in EVENT_STATUSES" :key="key" :value="key">{{ label }}</option>
            </select>
          </FormField>
          <p id="e-visibility" class="hint">{{ visibility }}</p>
          <BaseButton type="submit" size="lg" block :loading="saving" loading-text="Ukládám…">
            {{ isNew ? 'Uložit akci' : 'Uložit změny' }}
          </BaseButton>
          <p v-if="dirty && !isNew" class="hint hint--warning" role="status">Máte neuložené změny.</p>
          <a v-if="current" :href="`/akce/${current.slug}`" target="_blank" class="preview-link">Náhled na webu ↗</a>
        </section>

        <section v-if="current" class="adm-panel" aria-labelledby="h-res">
          <div class="adm-panel__head">
            <h2 id="h-res" class="editor__h3">Rezervace ({{ current.taken }} / {{ current.capacity }})</h2>
            <BaseButton v-if="reservations.length" size="sm" variant="quiet" :href="`/api/admin/events/${current.id}/reservations.csv`" download>
              Export CSV
            </BaseButton>
          </div>
          <p v-if="!reservations.length" class="adm-empty">Zatím žádné rezervace.</p>
          <ul v-else class="res-list">
            <li v-for="r in [...bookings, ...interests]" :key="r.id" class="res" :class="{ 'is-cancelled': r.status === 'zrusena' }">
              <div class="res__top">
                <b :class="{ muted: !r.name }">{{ r.name ?? 'Osobní údaje smazány' }}</b>
                <span class="adm-sub">{{ r.kind === 'zajem' ? 'zájem o další termín' : formatPersons(r.persons) }}</span>
              </div>
              <span v-if="r.email || r.phone" class="adm-sub res__contact">
                <a v-if="r.email" :href="`mailto:${r.email}`">{{ r.email }}</a><template v-if="r.email && r.phone"> · </template>
                <a v-if="r.phone" :href="`tel:${r.phone}`" class="nowrap">{{ r.phone }}</a>
              </span>
              <span v-if="r.company || r.billing" class="adm-sub">
                {{ r.billing?.name ?? r.company }}<template v-if="r.ico">, IČO {{ r.ico }}</template>
              </span>
              <span v-if="r.note" class="adm-sub res__note">„{{ r.note }}“</span>
              <div class="res__controls">
                <label :for="`res-${r.id}`" class="sr-only">Stav rezervace: {{ r.name ?? r.number }}</label>
                <select :id="`res-${r.id}`" class="adm-select" :value="r.status" @change="changeStatus(r, ($event.target as HTMLSelectElement).value as ReservationStatus)">
                  <option v-for="(label, key) in RESERVATION_STATUSES" :key="key" :value="key">{{ label }}</option>
                </select>
                <button
                  v-if="!r.personalDataDeletedAt"
                  type="button"
                  class="trash"
                  :aria-label="`Smazat osobní údaje: ${r.name}`"
                  title="Smazat osobní údaje (GDPR)"
                  @click="toAnonymize = r"
                >
                  <IconTrash :size="18" />
                </button>
              </div>
            </li>
          </ul>
          <p class="adm-panel__note">Koš smaže jméno, e-mail, telefon, firmu a poznámku účastníka. Počet míst zůstane zachovaný.</p>
        </section>
        <p v-if="current && current.capacity && freeSeats(current) === 0" class="hint">Akce je plně obsazená, na webu se nabízí „Zájem o další termín“.</p>
      </div>
    </form>

    <AdminConfirm :open="confirmDelete" title="Smazat akci?" confirm-label="Smazat akci" :busy="busy === 'del'" @close="confirmDelete = false" @confirm="remove">
      <p>
        Akce <b>{{ current?.title }}</b> se smaže natrvalo<template v-if="reservations.length"> i se všemi rezervacemi ({{ reservations.length }})</template>.
        Tento krok nejde vrátit.
      </p>
      <p v-if="reservations.length" class="muted">Pokud se akce jen nekoná, nastavte jí raději stav „Zrušeno“.</p>
    </AdminConfirm>

    <AdminConfirm :open="toAnonymize !== null" title="Smazat osobní údaje?" confirm-label="Smazat údaje" :busy="busy === 'anon'" @close="toAnonymize = null" @confirm="anonymize">
      <p>
        U rezervace <b>{{ toAnonymize?.number }}</b> se smaže jméno, e-mail, telefon, firma, fakturační údaje a poznámka
        ({{ toAnonymize?.name }}). Počet obsazených míst zůstane.
      </p>
      <p class="muted">Tento krok nejde vrátit. Pokud potřebujete vystavit fakturu, udělejte to předem.</p>
    </AdminConfirm>
  </div>
</template>

<style scoped>
.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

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
  flex: 1 1 340px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.editor__h2 {
  font: 600 1.375rem/1.875rem var(--font-serif);
}

.editor__h3 {
  font: 600 1.25rem/1.75rem var(--font-serif);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.times {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.choice {
  border: 0;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.choice__legend {
  font-weight: 600;
  padding: 0;
  margin-bottom: 4px;
}

.choice__options {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
}

.choice__option {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  cursor: pointer;
}

.choice__option input {
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--color-primary);
}

.hint {
  font: var(--text-small);
  color: var(--color-muted);
}

.hint--warning {
  color: var(--color-warning);
  font-weight: 600;
}

.side {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.preview-link {
  font-weight: 600;
  text-align: center;
}

.res-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.res {
  border-top: 1px solid var(--color-line-soft);
  padding: 12px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.res.is-cancelled .res__top b {
  text-decoration: line-through;
  color: var(--color-muted);
}

.res__top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.res__contact {
  overflow-wrap: anywhere;
}

.nowrap {
  white-space: nowrap;
}

.res__note {
  font-style: italic;
}

.res__controls {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 4px;
}

.res__controls .adm-select {
  flex: 1;
}

.trash {
  width: 44px;
  height: 44px;
  flex: none;
  border: 2px solid var(--color-error-border);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  color: var(--color-error);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.trash:hover {
  background: var(--color-error-soft);
}

@media (min-width: 768px) {
  .editor__main {
    padding: 28px;
  }

  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .span-2 {
    grid-column: 1 / -1;
  }
}
</style>
