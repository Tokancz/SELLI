<script setup lang="ts">
/**
 * Rezervační formulář na detailu akce.
 * Stavy: formulář → chyba (souhrn + chyby u polí) → odesílání → přijato (přesměrování).
 * U obsazené akce se mění na „Zájem o další termín“ (bez fakturačních údajů a počtu osob).
 * Chyba serveru: toast role="alert", údaje zůstanou vyplněné.
 */
import { freeSeats, type CourseEvent } from '#shared/types/event'
import {
  NOTE_MAX,
  hasErrors,
  validateReservation,
  type FormErrors,
  type ReservationField,
  type ReservationInput,
} from '#shared/utils/validation'

const props = defineProps<{ event: CourseEvent; full: boolean }>()

const toast = useToast()
const free = ref(freeSeats(props.event))
const isInterest = ref(props.full)
const mode = computed(() => (isInterest.value ? 'zajem' : 'rezervace'))

const form = reactive<ReservationInput>({
  name: '',
  email: '',
  phone: '',
  company: '',
  ico: '',
  persons: 1,
  note: '',
  terms: false,
  newsletter: false,
  website: '',
})

const errors = ref<FormErrors<ReservationField>>({})
const attempted = ref(false)
const sending = ref(false)
const billingOpen = ref(false)
const personsHint = computed(() => {
  const n = free.value
  return `${plural(n, 'Volné je', 'Volná jsou', 'Volných je')} ${n} ${plural(n, 'místo', 'místa', 'míst')}.`
})
const summary = ref<{ focus: () => void } | null>(null)

const uid = useId()
const fid = (name: string) => `${uid}-${name}`

// Pořadí polí v souhrnu odpovídá pořadí ve formuláři
const FIELD_ORDER: ReservationField[] = ['name', 'email', 'phone', 'company', 'ico', 'persons', 'note', 'terms']
const summaryItems = computed(() =>
  FIELD_ORDER.filter((f) => errors.value[f]).map((f) => ({ id: fid(f), error: errors.value[f]! })),
)

// Po prvním pokusu o odeslání kontrolujeme průběžně, ať chyba zmizí hned po opravě
watch(
  form,
  () => {
    if (attempted.value) errors.value = validateReservation(form, mode.value, free.value)
  },
  { deep: true },
)

watch(
  () => errors.value.ico || errors.value.company,
  (billingError) => {
    if (billingError) billingOpen.value = true
  },
)

async function showErrors() {
  await nextTick()
  summary.value?.focus()
}

async function submit() {
  if (sending.value) return
  attempted.value = true
  errors.value = validateReservation(form, mode.value, free.value)
  if (hasErrors(errors.value)) {
    await showErrors()
    return
  }

  sending.value = true
  try {
    const result = await $fetch('/api/reservations', {
      method: 'POST',
      body: { ...form, eventId: props.event.id },
    })
    if (result.token) {
      await navigateTo(`/rezervace/${result.token}`)
    } else {
      await navigateTo('/rezervace/odeslano')
    }
  } catch (error: unknown) {
    const err = error as { statusCode?: number; data?: { data?: Record<string, unknown> } }
    const data = err.data?.data
    if (err.statusCode === 422 && data?.errors) {
      // Mezitím se mohla změnit obsazenost (někdo jiný rezervoval)
      if (typeof data.free === 'number') free.value = data.free
      if (data.kind === 'zajem') isInterest.value = true
      errors.value = data.errors as FormErrors<ReservationField>
      await showErrors()
    } else if (typeof data?.message === 'string') {
      toast.error(data.message)
    } else {
      toast.error(`Rezervaci se nepodařilo odeslat. Zkuste to znovu, nebo volejte ${PRIMARY_PHONE.label}.`)
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="reservation">
    <div class="reservation__intro">
      <h2 :id="`${uid}-title`" class="reservation__title">
        {{ isInterest ? 'Zájem o další termín' : 'Rezervace místa' }}
      </h2>
      <p class="reservation__lead">
        {{
          isInterest
            ? 'Tento termín je plně obsazený. Nechte nám kontakt a ozveme se, jakmile vypíšeme další.'
            : 'Vyplnění zabere asi minutu. Neplatíte nic předem, fakturu pošleme e-mailem.'
        }}
      </p>
    </div>

    <ErrorSummary v-if="summaryItems.length" ref="summary" :errors="summaryItems" />

    <form class="reservation__form" novalidate :aria-labelledby="`${uid}-title`" @submit.prevent="submit">
      <FormField v-slot="f" :id="fid('name')" label="Jméno a příjmení" required :error="errors.name" class="span-2">
        <input
          :id="f.id"
          v-model="form.name"
          type="text"
          autocomplete="name"
          required
          maxlength="120"
          :aria-invalid="f.invalid"
          :aria-describedby="f.describedby"
        />
      </FormField>

      <FormField v-slot="f" :id="fid('email')" label="E-mail" required :error="errors.email">
        <input
          :id="f.id"
          v-model="form.email"
          type="email"
          autocomplete="email"
          inputmode="email"
          required
          :aria-invalid="f.invalid"
          :aria-describedby="f.describedby"
        />
      </FormField>

      <FormField v-slot="f" :id="fid('phone')" label="Telefon" required :error="errors.phone">
        <input
          :id="f.id"
          v-model="form.phone"
          type="tel"
          autocomplete="tel"
          required
          :aria-invalid="f.invalid"
          :aria-describedby="f.describedby"
        />
      </FormField>

      <template v-if="!isInterest">
        <div class="billing span-2" :class="{ 'is-open': billingOpen }">
          <button
            type="button"
            class="billing__toggle"
            :aria-expanded="billingOpen ? 'true' : 'false'"
            :aria-controls="`${uid}-billing`"
            @click="billingOpen = !billingOpen"
          >
            Fakturovat na firmu (nepovinné)
          </button>
          <div :id="`${uid}-billing`" class="billing__fields">
            <FormField v-slot="f" :id="fid('company')" label="Firma" :error="errors.company">
              <input
                :id="f.id"
                v-model="form.company"
                type="text"
                autocomplete="organization"
                maxlength="200"
                :aria-invalid="f.invalid"
                :aria-describedby="f.describedby"
              />
            </FormField>
            <FormField
              v-slot="f"
              :id="fid('ico')"
              label="IČO"
              :error="errors.ico"
              hint="Fakturační údaje doplníme podle IČO."
            >
              <input
                :id="f.id"
                v-model="form.ico"
                type="text"
                inputmode="numeric"
                maxlength="10"
                :aria-invalid="f.invalid"
                :aria-describedby="f.describedby"
              />
            </FormField>
          </div>
        </div>

        <FormField
          v-slot="f"
          :id="fid('persons')"
          label="Počet osob"
          required
          :error="errors.persons"
          :hint="personsHint"
        >
          <select
            :id="f.id"
            v-model.number="form.persons"
            required
            :aria-invalid="f.invalid"
            :aria-describedby="f.describedby"
          >
            <option v-for="n in Math.max(free, 1)" :key="n" :value="n">{{ n }}</option>
          </select>
        </FormField>
      </template>

      <FormField
        v-slot="f"
        :id="fid('note')"
        label="Poznámka"
        :error="errors.note"
        :hint="form.note.length > NOTE_MAX - 200 ? `${form.note.length} / ${NOTE_MAX} znaků` : undefined"
        class="span-2"
      >
        <textarea
          :id="f.id"
          v-model="form.note"
          rows="3"
          :aria-invalid="f.invalid"
          :aria-describedby="f.describedby"
        />
      </FormField>

      <!-- Past na roboty: skryté pole, člověk ho nevidí ani na něj nedojde tabulátorem -->
      <div class="trap" aria-hidden="true">
        <label :for="fid('website')">Nevyplňujte</label>
        <input :id="fid('website')" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <div class="consents span-2">
        <CheckboxField :id="fid('terms')" v-model="form.terms" required :error="errors.terms">
          Souhlasím s <NuxtLink :to="LEGAL_NAV.terms" target="_blank">obchodními a storno podmínkami</NuxtLink>. *
        </CheckboxField>
        <CheckboxField :id="fid('newsletter')" v-model="form.newsletter">
          Chci e-mailem dostávat novinky o kurzech a webinářích.
          <span class="muted">(nepovinné, odhlásit se můžete kdykoli)</span>
        </CheckboxField>
      </div>

      <div class="reservation__submit span-2">
        <BaseButton
          type="submit"
          size="lg"
          :loading="sending"
          :loading-text="isInterest ? 'Odesílám zájem…' : 'Odesílám rezervaci…'"
        >
          {{ isInterest ? 'Odeslat zájem' : 'Odeslat rezervaci' }}
        </BaseButton>
        <span class="legal-note">* povinné údaje</span>
      </div>

      <p class="legal-note span-2">
        Osobní údaje zpracováváme, abychom mohli {{ isInterest ? 'vás kontaktovat o dalším termínu' : 'rezervaci vyřídit a vystavit fakturu' }}.
        Více v <NuxtLink :to="LEGAL_NAV.privacy">zásadách ochrany osobních údajů</NuxtLink>.
      </p>
    </form>
  </div>
</template>

<style scoped>
.reservation {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.reservation__intro {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.reservation__title {
  font: 600 1.625rem/2.125rem var(--font-serif);
}

.reservation__lead {
  color: var(--color-ink-soft);
}

.reservation__form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.billing__toggle {
  width: 100%;
  min-height: 52px;
  padding: 12px 16px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  color: var(--color-primary);
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.billing__toggle::after {
  content: '+';
  font-size: 1.5rem;
  line-height: 1;
}

.billing.is-open .billing__toggle::after {
  content: '−';
}

.billing__fields {
  display: none;
  flex-direction: column;
  gap: 18px;
  padding: 16px 0 0;
}

.billing.is-open .billing__fields {
  display: flex;
}

.consents {
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid var(--color-line);
  padding-top: 20px;
}

.reservation__submit {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
  align-items: center;
}

.reservation__submit :deep(.btn) {
  width: 100%;
}

.trap {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

@media (min-width: 768px) {
  .reservation__title {
    font: 600 2rem/2.5rem var(--font-serif);
  }

  .reservation__form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  .span-2 {
    grid-column: 1 / -1;
  }

  /* Na širší obrazovce jsou fakturační pole rovnou vidět, ve dvou sloupcích */
  .billing {
    display: contents;
  }

  .billing__toggle {
    display: none;
  }

  .billing__fields,
  .billing.is-open .billing__fields {
    display: contents;
  }

  .reservation__submit :deep(.btn) {
    width: auto;
    padding-inline: 28px;
  }
}
</style>
