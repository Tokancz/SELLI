/**
 * Údaje o firmě na jednom místě (patička, kontakt, e-maily).
 * Hodnoty v hranatých závorkách jsou otevřené body z handoffu – doplní SELLI.
 */
export const SITE = {
  company: 'SELLI s.r.o.',
  slogan: 'Podpoříme Váš profesní růst.',
  claim: 'Vzdělávání dospělých a účetní služby od roku 1993.',
  founded: 1993,
  street: 'Masarykova 600',
  city: '438 01 Žatec',
  ico: '49096893',
  dic: 'CZ49096893',
  register: 'Zapsáno v obchodním rejstříku vedeném Krajským soudem v Ústí nad Labem, oddíl C, vložka 5357',
  director: 'Ing. Ernest Illés',
  lecturer: 'Ing. Ernest Illés',
  email: 'firma@selli.cz',
  officeHours: 'Pondělí–pátek 8:00–16:00',
  phones: [
    { label: '604 607 201', href: 'tel:+420604607201' },
    { label: '602 118 831', href: 'tel:+420602118831' },
  ],
  mapUrl: 'https://mapy.com/cs/?q=Masarykova%20600%2C%20438%2001%20%C5%BDatec',
} as const

export const PRIMARY_PHONE = SITE.phones[0]

export function yearsSinceFounded(now = new Date()): number {
  return now.getFullYear() - SITE.founded
}
