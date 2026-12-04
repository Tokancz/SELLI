<script setup lang="ts">
import { newsParagraphs } from '#shared/types/news'

useHead({ title: 'Aktuality' })
useSeoMeta({ description: 'Novinky ze SELLI: nové kurzy a webináře, změny v programu ÚČTO a účetnictví.' })

const { data: news } = await useFetch('/api/news', { default: () => [] })
</script>

<template>
  <div>
    <PageHeader title="Aktuality" lead="Novinky o kurzech, webinářích a programu ÚČTO." />
    <div class="container container--wide news">
      <div v-if="news.length" class="news__list">
        <article v-for="item in news" :key="item.id" class="news-item">
          <time v-if="item.publishedAt" :datetime="item.publishedAt" class="news-item__date tabular">
            {{ formatDate(item.publishedAt) }}
          </time>
          <div class="news-item__body">
            <h2 class="news-item__title">
              <NuxtLink :to="`/aktuality/${item.slug}`">{{ item.title }}</NuxtLink>
            </h2>
            <p class="news-item__perex">{{ newsParagraphs(item.body)[0] }}</p>
          </div>
        </article>
      </div>
      <EmptyState
        v-else
        title="Zatím tu nic není"
        text="Novinky o kurzech a webinářích sem budeme přidávat průběžně."
        action-label="Aktuální termíny"
        action-to="/akce"
      />
    </div>
  </div>
</template>

<style scoped>
.news {
  padding-top: 32px;
  padding-bottom: 64px;
  max-width: 960px;
  margin-inline: 0;
}

.news__list {
  border-top: 2px solid var(--color-ink);
  background: var(--color-white);
}

.news-item {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
  padding: 24px 16px;
  border-bottom: 1px solid var(--color-line);
}

.news-item__date {
  flex: none;
  width: 120px;
  color: var(--color-muted);
  font: var(--text-small);
  padding-top: 4px;
}

.news-item__body {
  flex: 1 1 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.news-item__title {
  font: var(--text-h3);
}

.news-item__title a {
  color: var(--color-ink);
  text-decoration: none;
}

.news-item__title a:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.news-item__perex {
  color: var(--color-ink-soft);
  max-width: var(--measure);
}

@media (min-width: 768px) {
  .news {
    padding-top: 48px;
    padding-bottom: 96px;
    margin-inline: auto;
    max-width: var(--container-wide);
  }

  .news__list {
    max-width: 960px;
    padding-inline: 8px;
  }

  .news-item__date {
    border-right: 3px double var(--color-line-strong);
    padding-right: 20px;
    text-align: right;
  }
}
</style>
