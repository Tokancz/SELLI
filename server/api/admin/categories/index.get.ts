import type { AdminServiceCategory } from '#shared/types/admin'

export default defineEventHandler((): AdminServiceCategory[] =>
  all<{ id: number; key: string; title: string; description: string; visible: number }>(
    'SELECT id, key, title, description, visible FROM service_categories ORDER BY sort, id',
  ).map((r) => ({ ...r, visible: r.visible === 1 })),
)
