<script setup lang="ts">
import { newsParagraphs } from '#shared/types/news'

const route = useRoute()
const { data, error } = await useFetch(`/api/news/${String(route.params.slug)}`)
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Aktualita nenalezena', fatal: true })
}
const item = computed(() => data.value!)
const paragraphs = computed(() => newsParagraphs(item.value.body))

useHead({ title: () => item.value.title })
useSeoMeta({ description: () => paragraphs.value[0]?.slice(0, 160) })
</script>

<template>
  <div class="container container--wide article">
    <Breadcrumbs :items="[{ label: 'Úvod', to: '/' }, { label: 'Aktuality', to: '/aktuality' }, { label: item.title }]" />
    <article class="article__body">
      <time v-if="item.publishedAt" :datetime="item.publishedAt" class="muted tabular">{{ formatDate(item.publishedAt) }}</time>
      <h1 class="article__title">{{ item.title }}</h1>
      <div class="prose">
        <p v-for="(p, i) in paragraphs" :key="i" :class="{ lead: i === 0 }">{{ p }}</p>
      </div>
    </article>
    <NuxtLink to="/aktuality" class="article__back">Všechny aktuality</NuxtLink>
  </div>
</template>

<style scoped>
.article {
  padding-top: 24px;
  padding-bottom: 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.article__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 42em;
}

.article__title {
  font: 700 2rem/2.5rem var(--font-serif);
  margin-bottom: 8px;
}

.prose p {
  white-space: pre-line;
}

.article__back {
  font-weight: 600;
  align-self: flex-start;
  padding-block: 8px;
}

@media (min-width: 768px) {
  .article {
    padding-top: 40px;
    padding-bottom: 96px;
  }

  .article__title {
    font: var(--text-h1);
  }
}
</style>
