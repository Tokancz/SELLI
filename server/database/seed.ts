/**
 * UKÁZKOVÁ DATA PRO VÝVOJ – podle návrhu na plátně. Do produkce se nenahrávají.
 * Ceny jsou záměrně prázdné (v návrhu [CENA]), jména účastníků jsou smyšlená.
 */
import { pragueLocalToIso, slugify } from '#shared/utils/format'
import { run, transaction } from '../utils/db'

/** Datum středy za `weeks` týdnů od dneška (YYYY-MM-DD) */
function wednesdayIn(weeks: number): string {
  const d = new Date()
  d.setDate(d.getDate() + weeks * 7 + ((3 - d.getDay() + 7) % 7))
  return d.toISOString().slice(0, 10)
}

const SAMPLE_EVENTS = [
  {
    title: 'ÚČTO: roční uzávěrka krok za krokem',
    type: 'webinar',
    week: 5,
    from: '09:00',
    to: '12:00',
    place: null,
    capacity: 12,
    perex:
      'Projdeme celou uzávěrku přímo v programu ÚČTO, od kontroly účtů po podklady pro daňové přiznání. Ptát se můžete průběžně.',
    program: [
      'Kontrola zůstatků a účtů před uzávěrkou',
      'Inventarizace, dohadné položky a časové rozlišení',
      'Odpisy majetku v ÚČTO',
      'Uzavření a otevření účetních knih',
      'Podklady pro daňové přiznání a výkazy',
    ],
    audience:
      'Pro účetní, OSVČ a malé firmy, které už v ÚČTO pracují a chtějí uzávěrku zvládnout samy a v klidu. Stačí počítač s internetem a nainstalovaný program.',
    reservations: [
      ['Jana Nováková', 1, 'nova'],
      ['Marie Dvořáková', 1, 'nova'],
      ['Tomáš Král', 3, 'potvrzena'],
      ['Eva Procházková', 3, 'potvrzena'],
    ],
  },
  {
    title: 'ÚČTO: mzdy a personalistika v praxi',
    type: 'webinar',
    week: 6,
    from: '09:00',
    to: '12:00',
    place: null,
    capacity: 12,
    perex: 'Mzdy v ÚČTO od nástupu zaměstnance po roční zúčtování. Na praktických příkladech.',
    program: ['Nastavení zaměstnance a pracovního poměru', 'Měsíční zpracování mezd', 'Výkazy pro úřady', 'Roční zúčtování daně'],
    audience: 'Pro účetní a malé firmy, které zpracovávají mzdy v ÚČTO.',
    reservations: [
      ['Petr Svoboda', 2, 'nova'],
      ['Lenka Malá', 3, 'potvrzena'],
    ],
  },
  {
    title: 'ÚČTO od základů',
    type: 'individualni',
    week: 7,
    from: '08:30',
    to: '14:30',
    place: 'učebna SELLI v Žatci',
    capacity: 2,
    perex: 'Individuální kurz pro začátečníky. Probereme to, co ve své práci opravdu potřebujete.',
    program: ['Instalace a první nastavení', 'Doklady a jejich zaúčtování', 'Banka a pokladna', 'Přehledy a tisky'],
    audience: 'Pro ty, kdo s programem ÚČTO začínají.',
    reservations: [['Karel Dušek', 1, 'potvrzena']],
  },
  {
    title: 'ÚČTO: daňová evidence pro OSVČ',
    type: 'webinar',
    week: 8,
    from: '09:00',
    to: '12:00',
    place: null,
    capacity: 12,
    perex: 'Daňová evidence v ÚČTO pro živnostníky, od prvního dokladu po podklady k přiznání.',
    program: ['Příjmy a výdaje', 'Pohledávky a závazky', 'Majetek a odpisy', 'Podklady pro daňové přiznání'],
    audience: 'Pro OSVČ, které si vedou daňovou evidenci samy.',
    reservations: [
      ['Firma Alfa, Jan Bílý', 6, 'potvrzena'],
      ['Hana Černá', 6, 'potvrzena'],
    ],
  },
  {
    title: 'ÚČTO: DPH a kontrolní hlášení',
    type: 'webinar',
    week: 10,
    from: '09:00',
    to: '12:00',
    place: null,
    capacity: 12,
    perex: 'Přiznání k DPH a kontrolní hlášení z programu ÚČTO bez stresu.',
    program: ['Nastavení plátce DPH', 'Evidence pro DPH', 'Přiznání k DPH', 'Kontrolní hlášení a souhrnné hlášení'],
    audience: 'Pro plátce DPH a jejich účetní.',
    reservations: [['Ondřej Veselý', 1, 'nova']],
  },
] as const

export function seedSampleData() {
  transaction(() => {
    let number = 1
    for (const e of SAMPLE_EVENTS) {
      const date = wednesdayIn(e.week)
      const result = run(
        `INSERT INTO events (slug, title, type, start_at, end_at, place, capacity, perex, program, audience, status, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'zverejneno', 1)`,
        slugify(e.title),
        e.title,
        e.type,
        pragueLocalToIso(date, e.from),
        pragueLocalToIso(date, e.to),
        e.place,
        e.capacity,
        e.perex,
        JSON.stringify(e.program),
        e.audience,
      )
      for (const [name, persons, status] of e.reservations) {
        run(
          `INSERT INTO reservations (event_id, number, persons, status, name, email, phone, terms_accepted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          Number(result.lastInsertRowid),
          `${new Date().getFullYear()}-${String(number++).padStart(4, '0')}`,
          persons,
          status,
          name,
          `${slugify(name).replace(/-/g, '.')}@example.com`,
          '+420 600 000 000',
          new Date().toISOString(),
        )
      }
    }

    // Koncept bez termínu (v administraci „termín nezadán“)
    run(
      `INSERT INTO events (slug, title, type, capacity, status, published) VALUES ('novinky-v-ucto-2027', 'Novinky v ÚČTO 2027', 'webinar', 12, 'koncept', 0)`,
    )

    // Proběhlá akce – na starém odkazu ukáže „Tato akce už proběhla“
    const past = wednesdayIn(-3)
    run(
      `INSERT INTO events (slug, title, type, start_at, end_at, capacity, perex, status, published)
       VALUES ('jak-vyuzivam-ai-v-ucetnictvi', 'Jak využívám AI v účetnictví', 'webinar', ?, ?, 12, 'Ukázka proběhlé akce.', 'zverejneno', 1)`,
      pragueLocalToIso(past, '09:00'),
      pragueLocalToIso(past, '10:30'),
    )

    run(
      `INSERT INTO news (slug, title, body, published_at, published) VALUES (?, ?, ?, ?, 1)`,
      'informacni-webinare-pro-osvc',
      'Informační webináře pro OSVČ s ÚČTO2027',
      'Připravujeme sérii informačních webinářů pro OSVČ, které používají ÚČTO2027: EET 2.0, mzdová uzávěrka roku 2026 a uzavření daňové evidence za rok 2026. Podrobnosti o obsahu a přihlašování zveřejníme v přehledu termínů.',
      new Date().toISOString(),
    )
  })
}
