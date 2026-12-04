import type { CourseEvent } from '#shared/types/event'
import { formatDate, formatDateTimeLong, formatPersons, formatPrice } from '#shared/utils/format'
import { PRIMARY_PHONE, SITE } from '#shared/utils/site'
import { C, SERIF, emailLayout, esc, link } from './layout'

export interface ReservationMailData {
  kind: 'rezervace' | 'zajem'
  number: string
  name: string
  email: string
  phone: string
  persons: number
  company: string | null
  note: string | null
  event: CourseEvent
}

function shortTitle(title: string): string {
  return title.replace(/^ÚČTO:\s*/, 'ÚČTO – ')
}

/**
 * Oslovení bez jména: „Dobrý den, Jana Nováková“ česky nezní dobře (chybí 5. pád)
 * a automatické skloňování jmen by dělalo chyby.
 */
function greeting(_name: string): string {
  return 'Dobrý den,'
}

function row(label: string, value: string, last = false): string {
  const border = last ? '' : `border-bottom:1px solid ${C.line};`
  return `<tr><td style="padding:10px 14px;color:${C.muted};${border}width:38%;vertical-align:top;">${esc(label)}</td><td style="padding:10px 14px;font-weight:bold;${border}">${value}</td></tr>`
}

/** Potvrzení pro účastníka */
export function reservationConfirmationMail(d: ReservationMailData, siteUrl: string) {
  const e = d.event
  const isInterest = d.kind === 'zajem'
  const when = e.start ? formatDateTimeLong(e.start, e.end) : ''
  const place = e.place === null ? 'Online (odkaz pošleme před začátkem)' : e.place
  const terms = `${siteUrl}/obchodni-podminky`
  const subject = isInterest
    ? `Zájem o další termín: ${shortTitle(e.title)}`
    : `Rezervace přijata: ${shortTitle(e.title)}${e.start ? `, ${formatDate(e.start)}` : ''}`

  const rows = isInterest
    ? [row('Akce', esc(e.title)), row('Obsazený termín', esc(when)), row('Číslo', esc(d.number), true)]
    : [
        row('Akce', esc(e.title)),
        row('Termín', esc(when)),
        row('Místo', esc(place)),
        row('Počet osob', esc(d.persons)),
        row('Cena', `${esc(formatPrice(e.priceCzk))}${e.priceCzk ? ' za osobu' : ''}`),
        row('Číslo rezervace', esc(d.number), true),
      ]

  const steps = isInterest
    ? ['Jakmile vypíšeme další termín, ozveme se vám jako prvním.', 'Pak se sami rozhodnete, jestli si místo zarezervujete.']
    : [
        'Rezervaci potvrdíme a pošleme fakturu se splatností.',
        e.place === null ? 'Před začátkem vám pošleme odkaz pro připojení.' : 'Před začátkem vám pošleme pokyny, jak k nám trefit.',
        e.place === null ? 'Připravte si počítač s internetem a program ÚČTO.' : 'Vezměte si s sebou notebook s programem ÚČTO, pokud ho máte.',
      ]

  const body = `
<h1 style="margin:0 0 18px;font-family:${SERIF};font-size:26px;line-height:34px;color:${C.ink};">${esc(greeting(d.name))}</h1>
<p style="margin:0 0 18px;">${
    isInterest
      ? 'děkujeme za zájem. Tento termín je už plně obsazený, ale váš kontakt máme zapsaný.'
      : `děkujeme za rezervaci. Vaše místo ${e.type === 'webinar' ? 'na webináři' : 'na kurzu'} máme zapsané.`
  }</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid ${C.line};font-size:16px;line-height:24px;margin:0 0 18px;">
${rows.join('\n')}
</table>
<p style="margin:0;"><b>Co bude dál</b></p>
<ol style="margin:6px 0 18px;padding-left:22px;">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p style="margin:0 0 18px;">Potřebujete ${isInterest ? 'něco změnit' : 'rezervaci změnit nebo zrušit'}? Ozvěte se na ${link(PRIMARY_PHONE.href, PRIMARY_PHONE.label)} nebo odpovězte na tento e-mail.${
    isInterest ? '' : ` Platí ${link(terms, 'obchodní a storno podmínky')}.`
  }</p>
<p style="margin:0;">Těšíme se na vás.<br><b>Tým SELLI</b></p>`

  const text = [
    greeting(d.name),
    '',
    isInterest
      ? 'děkujeme za zájem. Tento termín je už plně obsazený, ale váš kontakt máme zapsaný.'
      : 'děkujeme za rezervaci. Vaše místo máme zapsané.',
    '',
    `Akce: ${e.title}`,
    when && `Termín: ${when}`,
    !isInterest && `Místo: ${place}`,
    !isInterest && `Počet osob: ${d.persons}`,
    !isInterest && `Cena: ${formatPrice(e.priceCzk)}`,
    `Číslo: ${d.number}`,
    '',
    'Co bude dál:',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `Změna nebo storno: ${PRIMARY_PHONE.label}, ${SITE.email}`,
    !isInterest && `Obchodní a storno podmínky: ${terms}`,
    '',
    'Tým SELLI',
    `${SITE.company}, ${SITE.street}, ${SITE.city}, IČO: ${SITE.ico}`,
  ]
    .filter((l) => l !== false && l !== undefined)
    .join('\n')

  return {
    subject,
    html: emailLayout({
      preheader: isInterest
        ? 'Ozveme se, jakmile vypíšeme další termín.'
        : 'Děkujeme za rezervaci. Fakturu pošleme v dalším e-mailu.',
      body,
      siteUrl,
    }),
    text,
  }
}

/** Upozornění pro SELLI na novou rezervaci */
export function reservationNotificationMail(d: ReservationMailData, siteUrl: string) {
  const e = d.event
  const label = d.kind === 'zajem' ? 'Zájem o další termín' : 'Nová rezervace'
  const lines = [
    `${label}: ${e.title}${e.start ? `, ${formatDate(e.start)}` : ''}`,
    '',
    `Číslo: ${d.number}`,
    `Jméno: ${d.name}`,
    `E-mail: ${d.email}`,
    `Telefon: ${d.phone}`,
    d.kind === 'rezervace' ? `Počet osob: ${formatPersons(d.persons)}` : '',
    d.company ? `Firma: ${d.company}` : '',
    d.note ? `Poznámka: ${d.note}` : '',
    '',
    `Administrace: ${siteUrl}/admin/akce/${e.id}`,
  ].filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
  return {
    subject: `${label}: ${shortTitle(e.title)} (${d.name})`,
    text: lines.join('\n'),
    html: `<pre style="font-family:Arial,sans-serif;font-size:15px;line-height:22px;white-space:pre-wrap;">${esc(lines.join('\n'))}</pre>`,
  }
}

export interface ApprovedMailData {
  number: string
  persons: number
  event: CourseEvent
}

/** „Rezervace potvrzena“ – posílá se, když správce v administraci rezervaci potvrdí */
export function reservationApprovedMail(d: ApprovedMailData, siteUrl: string) {
  const e = d.event
  const online = e.place === null
  const when = e.start ? formatDateTimeLong(e.start, e.end) : ''
  const place = online ? 'Online (odkaz pošleme před začátkem)' : e.place!
  const terms = `${siteUrl}/obchodni-podminky`
  const subject = `Rezervace potvrzena: ${shortTitle(e.title)}${e.start ? `, ${formatDate(e.start)}` : ''}`
  const total = e.priceCzk ? e.priceCzk * d.persons : null

  const rows = [
    row('Akce', esc(e.title)),
    row('Termín', esc(when)),
    row('Místo', esc(place)),
    row('Počet osob', esc(d.persons)),
    row('Cena', total !== null && d.persons > 1 ? `${esc(formatPrice(total))} (${esc(formatPrice(e.priceCzk))} za osobu)` : esc(formatPrice(e.priceCzk))),
    row('Číslo rezervace', esc(d.number), true),
  ]

  const steps = [
    'Fakturu se splatností vám pošleme v samostatném e-mailu.',
    online ? 'Před začátkem vám pošleme odkaz pro připojení.' : 'Před začátkem vám pošleme pokyny, jak k nám trefit.',
    online ? 'Připravte si počítač s internetem a program ÚČTO.' : 'Vezměte si s sebou notebook s programem ÚČTO, pokud ho máte.',
  ]

  const intro = `vaši rezervaci ${e.type === 'webinar' ? 'na webinář' : 'na kurz'} potvrzujeme. Místo máte jisté.`

  const body = `
<h1 style="margin:0 0 18px;font-family:${SERIF};font-size:26px;line-height:34px;color:${C.ink};">Dobrý den,</h1>
<p style="margin:0 0 18px;">${esc(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid ${C.line};font-size:16px;line-height:24px;margin:0 0 18px;">
${rows.join('\n')}
</table>
<p style="margin:0;"><b>Co bude dál</b></p>
<ol style="margin:6px 0 18px;padding-left:22px;">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p style="margin:0 0 18px;">Nemůžete přijít? Dejte nám vědět na ${link(PRIMARY_PHONE.href, PRIMARY_PHONE.label)} nebo odpovězte na tento e-mail. Platí ${link(terms, 'obchodní a storno podmínky')}.</p>
<p style="margin:0;">Těšíme se na vás.<br><b>Tým SELLI</b></p>`

  const text = [
    'Dobrý den,',
    '',
    intro,
    '',
    `Akce: ${e.title}`,
    when && `Termín: ${when}`,
    `Místo: ${place}`,
    `Počet osob: ${d.persons}`,
    `Cena: ${total !== null && d.persons > 1 ? `${formatPrice(total)} (${formatPrice(e.priceCzk)} za osobu)` : formatPrice(e.priceCzk)}`,
    `Číslo rezervace: ${d.number}`,
    '',
    'Co bude dál:',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `Storno nebo změna: ${PRIMARY_PHONE.label}, ${SITE.email}`,
    `Obchodní a storno podmínky: ${terms}`,
    '',
    'Tým SELLI',
    `${SITE.company}, ${SITE.street}, ${SITE.city}, IČO: ${SITE.ico}`,
  ]
    .filter(Boolean)
    .join('\n')

  return {
    subject,
    html: emailLayout({ preheader: 'Místo máte jisté. Fakturu pošleme v samostatném e-mailu.', body, siteUrl }),
    text,
  }
}
