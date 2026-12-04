/**
 * Společný obal e-mailů. E-mailové aplikace nepodporují flexbox ani externí CSS,
 * proto tabulky, inline styly a šířka 600 px. Literata → záloha Georgia.
 * Logo se načítá z webu (public/img/logo-selli-email.png), takže e-maily potřebují správné NUXT_PUBLIC_SITE_URL.
 */
import { SITE } from '#shared/utils/site'

export const C = {
  primary: '#1369A2',
  ink: '#0F2233',
  inkSoft: '#33475A',
  muted: '#4E6070',
  line: '#D3E1EC',
  paper: '#F6F9FB',
  outer: '#E9ECEE',
}

export const SERIF = "Georgia, 'Times New Roman', serif"
export const SANS = "'Source Sans 3', Arial, Helvetica, sans-serif"

export function esc(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function link(href: string, label: string): string {
  return `<a href="${esc(href)}" style="color:${C.primary};">${esc(label)}</a>`
}

export function emailLayout(opts: { preheader: string; body: string; siteUrl: string }): string {
  const privacy = `${opts.siteUrl}/ochrana-osobnich-udaju`
  // PNG (SVG Gmail ani Outlook nezobrazí), 2× rozlišení pro ostré zobrazení; bílé na průhledném pozadí.
  // Když klient obrázky blokuje, ukáže se alt „SELLI“ bílým písmem na modré hlavičce.
  const logo = `${opts.siteUrl}/img/logo-selli-email.png`
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SELLI</title>
</head>
<body style="margin:0;padding:0;background:${C.outer};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.outer};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:10px;">
<tr><td style="background:${C.primary};padding:22px 32px;border-radius:10px 10px 0 0;font-family:${SERIF};font-size:26px;line-height:32px;font-weight:bold;color:#ffffff;letter-spacing:1px;">
<a href="${esc(opts.siteUrl)}" style="color:#ffffff;text-decoration:none;"><img src="${esc(logo)}" width="94" height="32" alt="SELLI" style="display:block;width:94px;height:32px;border:0;outline:none;color:#ffffff;font-family:${SERIF};font-size:20px;line-height:32px;font-weight:bold;"></a>
</td></tr>
<tr><td style="padding:32px;font-family:${SANS};font-size:17px;line-height:27px;color:${C.ink};">
${opts.body}
</td></tr>
<tr><td style="background:${C.paper};border-top:1px solid ${C.line};padding:20px 32px;border-radius:0 0 10px 10px;font-family:${SANS};font-size:14px;line-height:21px;color:${C.muted};">
${esc(SITE.company)}, ${esc(SITE.street)}, ${esc(SITE.city)}, IČO: ${esc(SITE.ico)}<br>
${esc(SITE.register)}<br>
Tel. ${SITE.phones.map((p) => esc(p.label)).join(', ')}, ${esc(SITE.email)}<br>
E-mail jsme poslali, protože jste si u nás rezervovali místo. Údaje zpracováváme podle ${link(privacy, 'zásad ochrany osobních údajů')}.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}
