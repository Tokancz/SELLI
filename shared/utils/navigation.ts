export interface NavItem {
  label: string
  /** delší popisek pro mobilní menu */
  mobileLabel?: string
  to: string
}

export const MAIN_NAV: NavItem[] = [
  { label: 'Kurzy a webináře', to: '/akce' },
  { label: 'Individuální kurz', mobileLabel: 'Individuální kurz ÚČTO', to: '/individualni-kurz' },
  { label: 'Účetní služby', to: '/ucetni-sluzby' },
  { label: 'Poradenství', to: '/poradenstvi' },
  { label: 'O nás', to: '/o-nas' },
  { label: 'Aktuality', to: '/aktuality' },
  { label: 'Kontakt', to: '/kontakt' },
]

export const LEGAL_NAV = {
  privacy: '/ochrana-osobnich-udaju',
  terms: '/obchodni-podminky',
  cookies: '/zasady-cookies',
} as const

/** Je položka menu aktivní pro danou cestu? (detail akce patří pod Kurzy a webináře) */
export function isNavActive(item: NavItem, path: string): boolean {
  if (item.to === '/akce') return path === '/akce' || path.startsWith('/akce/') || path.startsWith('/rezervace')
  return path === item.to || path.startsWith(item.to + '/')
}
