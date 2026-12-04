<script setup lang="ts">
/**
 * Formulář poptávky / kontaktní formulář. Varianta `individualni-kurz` přidává místo, termín a témata.
 * Po odeslání se formulář nahradí potvrzením (focus na nadpis potvrzení).
 */
import {
  COURSE_PLACES,
  COURSE_TOPICS,
  MESSAGE_MAX,
  hasErrors,
  validateInquiry,
  type FormErrors,
  type InquiryField,
  type InquiryInput,
  type InquiryKind,
} from '#shared/utils/validation'

const props = withDefaults(
  defineProps<{
    kind: InquiryKind
    title?: string
    intro?: string
    submitLabel?: string
    withCompany?: boolean
  }>(),
  { title: 'Napište nám', submitLabel: 'Odeslat zprávu' },
)

const toast = useToast()
const isCourse = computed(() => props.kind === 'individualni-kurz')

const form = reactive<InquiryInput>({
  kind: props.kind,
  name: '',
  email: '',
  phone: '',
  company: '',
  message: '',
  place: isCourse.value ? COURSE_PLACES[0] : '',
  term: '',
  topics: [],
  website: '',
})

const errors = ref<FormErrors<InquiryField>>({})
const attempted = ref(false)
const sending = ref(false)
const sent = ref(false)
const summary = ref<{ focus: () => void } | null>(null)
const doneHeading = ref<HTMLElement | null>(null)

const uid = useId()
const fid = (name: string) => `${uid}-${name}`

const ORDER: InquiryField[] = ['name', 'email', 'phone', 'company', 'place', 'term', 'topics', 'message']
const summaryItems = computed(() =>
  ORDER.filter((f) => errors.value[f]).map((f) => ({
    id: f === 'topics' ? fid('topic-0') : f === 'place' ? fid('place-0') : fid(f),
    error: errors.value[f]!,
  })),
)

watch(
  form,
  () => {
    if (attempted.value) errors.value = validateInquiry(form)
  },
  { deep: true },
)

async function submit() {
  if (sending.value) return
  attempted.value = true
  errors.value = validateInquiry(form)
  if (hasErrors(errors.value)) {
    await nextTick()
    summary.value?.focus()
    return
  }
  sending.value = true
  try {
    await $fetch('/api/inquiries', { method: 'POST', body: form })
    sent.value = true
    await nextTick()
    doneHeading.value?.focus()
  } catch (error: unknown) {
    const err = error as { statusCode?: number; data?: { data?: Record<string, unknown> } }
    const data = err.data?.data
    if (err.statusCode === 422 && data?.errors) {
      errors.value = data.errors as FormErrors<InquiryField>
      await nextTick()
      summary.value?.focus()
    } else if (typeof data?.message === 'string') {
      toast.error(data.message)
    } else {
      toast.error(`Zprávu se nepodařilo odeslat. Zkuste to znovu, nebo volejte ${PRIMARY_PHONE.label}.`)
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="inquiry">
    <div v-if="sent" class="inquiry__done" role="status">
      <span class="inquiry__done-icon"><IconCheck :size="28" :stroke-width="2.6" /></span>
      <h2 ref="doneHeading" tabindex="-1" class="inquiry__title">Děkujeme, zprávu máme</h2>
      <p>
        Odpovíme co nejdříve na <b>{{ form.email }}</b>. Kdyby něco spěchalo, volejte
        <a :href="PRIMARY_PHONE.href">{{ PRIMARY_PHONE.label }}</a>.
      </p>
    </div>

    <template v-else>
      <div class="inquiry__intro">
        <h2 :id="`${uid}-title`" class="inquiry__title">{{ title }}</h2>
        <p v-if="intro" class="inquiry__lead">{{ intro }}</p>
      </div>

      <ErrorSummary v-if="summaryItems.length" ref="summary" :errors="summaryItems" />

      <form class="inquiry__form" novalidate :aria-labelledby="`${uid}-title`" @submit.prevent="submit">
        <FormField v-slot="f" :id="fid('name')" label="Jméno a příjmení" required :error="errors.name" class="span-2">
          <input :id="f.id" v-model="form.name" type="text" autocomplete="name" required maxlength="120" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>
        <FormField v-slot="f" :id="fid('email')" label="E-mail" required :error="errors.email">
          <input :id="f.id" v-model="form.email" type="email" autocomplete="email" inputmode="email" required :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>
        <FormField v-slot="f" :id="fid('phone')" label="Telefon" :error="errors.phone">
          <input :id="f.id" v-model="form.phone" type="tel" autocomplete="tel" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>
        <FormField v-if="withCompany || isCourse" v-slot="f" :id="fid('company')" label="Firma" :error="errors.company" class="span-2">
          <input :id="f.id" v-model="form.company" type="text" autocomplete="organization" maxlength="200" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>

        <template v-if="isCourse">
          <fieldset class="choice span-2">
            <legend class="choice__legend">Kde má kurz probíhat?</legend>
            <div class="choice__options">
              <label v-for="(place, i) in COURSE_PLACES" :key="place" class="choice__option">
                <input :id="fid(`place-${i}`)" v-model="form.place" type="radio" :value="place" :name="fid('place')" />
                {{ place }}
              </label>
            </div>
          </fieldset>

          <FormField
            v-slot="f"
            :id="fid('term')"
            label="Kdy by se vám to hodilo"
            :error="errors.term"
            hint="Například „v únoru, ideálně ve středu dopoledne“."
            class="span-2"
          >
            <input :id="f.id" v-model="form.term" type="text" maxlength="200" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
          </FormField>

          <fieldset class="choice span-2" :aria-describedby="errors.topics ? fid('topics-err') : undefined">
            <legend class="choice__legend">Témata <span class="muted">(vyberte, co potřebujete)</span></legend>
            <div class="choice__grid">
              <label v-for="(topic, i) in COURSE_TOPICS" :key="topic" class="choice__option">
                <input :id="fid(`topic-${i}`)" v-model="form.topics" type="checkbox" :value="topic" />
                {{ topic }}
              </label>
            </div>
            <span v-if="errors.topics" :id="fid('topics-err')" class="choice__error">⚠ {{ errors.topics.message }}</span>
          </fieldset>
        </template>

        <FormField
          v-slot="f"
          :id="fid('message')"
          :label="isCourse ? 'Co dalšího bychom měli vědět' : 'Zpráva'"
          :required="!isCourse"
          :error="errors.message"
          :hint="form.message.length > MESSAGE_MAX - 300 ? `${form.message.length} / ${MESSAGE_MAX} znaků` : undefined"
          class="span-2"
        >
          <textarea :id="f.id" v-model="form.message" :rows="isCourse ? 3 : 5" :required="!isCourse" :aria-invalid="f.invalid" :aria-describedby="f.describedby" />
        </FormField>

        <div class="trap" aria-hidden="true">
          <label :for="fid('website')">Nevyplňujte</label>
          <input :id="fid('website')" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
        </div>

        <div class="inquiry__submit span-2">
          <BaseButton type="submit" size="lg" :loading="sending" loading-text="Odesílám…">{{ submitLabel }}</BaseButton>
          <span class="legal-note">* povinné údaje</span>
        </div>
        <p class="legal-note span-2">
          Údaje použijeme jen k odpovědi na vaši zprávu. Více v
          <NuxtLink :to="LEGAL_NAV.privacy">zásadách ochrany osobních údajů</NuxtLink>.
        </p>
      </form>
    </template>
  </div>
</template>

<style scoped>
.inquiry {
  background: var(--color-white);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel-lg);
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.inquiry__intro {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.inquiry__title {
  font: 600 1.625rem/2.125rem var(--font-serif);
}

.inquiry__title:focus {
  outline: none;
}

.inquiry__lead {
  color: var(--color-ink-soft);
}

.inquiry__form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.choice {
  border: 0;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.choice__legend {
  font-weight: 600;
  padding: 0;
  margin-bottom: 8px;
}

.choice__options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
}

.choice__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px 24px;
}

.choice__option {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 44px;
  cursor: pointer;
}

.choice__option input {
  flex: none;
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--color-primary);
}

.choice__error {
  font: 600 1rem/1.5rem var(--font-sans);
  color: var(--color-error);
}

.inquiry__submit {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
  align-items: center;
}

.inquiry__done {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
}

.inquiry__done-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--color-green-soft);
  color: var(--color-green);
  display: flex;
  align-items: center;
  justify-content: center;
}

.trap {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

@media (min-width: 768px) {
  .inquiry {
    padding: 32px;
  }

  .inquiry__title {
    font: 600 1.75rem/2.25rem var(--font-serif);
  }

  .inquiry__form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 16px;
  }

  .span-2 {
    grid-column: 1 / -1;
  }

  .choice__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
