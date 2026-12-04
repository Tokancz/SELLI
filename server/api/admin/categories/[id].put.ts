/** Kategorie služeb: přepínač Zobrazit na webu */
export default defineEventHandler(async (event) => {
  const id = routeId(event)
  const body = (await readBody<{ visible?: unknown }>(event)) ?? {}
  const result = run('UPDATE service_categories SET visible = ? WHERE id = ?', body.visible === true ? 1 : 0, id)
  if (!result.changes) notFound('Kategorie')
  return { ok: true }
})
