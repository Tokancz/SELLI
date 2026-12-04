import type { FieldError } from '#shared/utils/validation'

interface FetchErrorLike {
  statusCode?: number
  data?: { data?: { message?: unknown; errors?: unknown } }
}

/**
 * Společné věci administrace: zpracování chyb API (toast, při vypršení přihlášení návrat na přihlášení)
 * a počty pro odznaky v menu.
 */
export function useAdmin() {
  const toast = useToast()
  const { clear } = useUserSession()
  const route = useRoute()

  const counts = useState('admin-counts', () => ({ newReservations: 0, openInquiries: 0 }))

  async function refreshCounts() {
    try {
      counts.value = await $fetch('/api/admin/counts')
    } catch {
      /* odznaky nejsou důležité */
    }
  }

  /**
   * Zpracuje chybu z $fetch. Vrací chyby u polí (422), pokud nějaké přišly; jinak ukáže toast.
   */
  async function handleError<K extends string>(error: unknown, fallback: string): Promise<Partial<Record<K, FieldError>> | null> {
    const err = error as FetchErrorLike
    const data = err.data?.data
    if (err.statusCode === 401) {
      await clear()
      toast.error('Přihlášení vypršelo. Přihlaste se prosím znovu, neuložené změny se ztratily.')
      await navigateTo({ path: '/admin/prihlaseni', query: { zpet: route.fullPath } })
      return null
    }
    if (err.statusCode === 422 && data?.errors && typeof data.errors === 'object') {
      return data.errors as Partial<Record<K, FieldError>>
    }
    toast.error(typeof data?.message === 'string' ? data.message : fallback)
    return null
  }

  return { counts, refreshCounts, handleError, toast }
}
