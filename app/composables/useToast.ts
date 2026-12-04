export interface Toast {
  id: number
  type: 'success' | 'error'
  message: string
}

let nextId = 1

/**
 * Oznámení vpravo nahoře. Úspěch zmizí po 5 s, chyba zůstává do zavření.
 */
export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function show(type: Toast['type'], message: string) {
    const id = nextId++
    toasts.value = [...toasts.value, { id, type, message }]
    if (type === 'success' && import.meta.client) setTimeout(() => dismiss(id), 5000)
    return id
  }

  return {
    toasts,
    dismiss,
    success: (message: string) => show('success', message),
    error: (message: string) => show('error', message),
  }
}
