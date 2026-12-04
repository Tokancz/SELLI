import type { InjectionKey, Ref } from 'vue'

/**
 * Jediný samovolný pohyb webu: při prvním zobrazení seznamu termínů se obsazená místa
 * v SeatTally postupně „zapíšou“. Seznam (EventList) to spustí jednou přes IntersectionObserver.
 */
export interface TallyReveal {
  revealed: Ref<boolean>
}

export const TALLY_REVEAL: InjectionKey<TallyReveal> = Symbol('tally-reveal')

export function provideTallyReveal(target: Ref<HTMLElement | null>) {
  const revealed = ref(false)
  provide(TALLY_REVEAL, { revealed })

  onMounted(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window) || !target.value) {
      revealed.value = true
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          revealed.value = true
          observer.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(target.value)
    onBeforeUnmount(() => observer.disconnect())
  })
}
