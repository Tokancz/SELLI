/** Kategorie služeb zobrazené na webu (blok „S čím vám pomůžeme“). */
export default defineEventHandler(() => {
  return all<{ key: string; title: string; description: string }>(
    'SELECT key, title, description FROM service_categories WHERE visible = 1 ORDER BY sort, id',
  )
})
