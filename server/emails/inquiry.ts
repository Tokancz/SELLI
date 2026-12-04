import { INQUIRY_LABELS, type InquiryInput } from '#shared/utils/validation'
import { esc } from './layout'

/** Upozornění pro SELLI na novou poptávku / zprávu. Odpovědět jde rovnou (Reply-To = odesílatel). */
export function inquiryNotificationMail(input: InquiryInput, siteUrl: string) {
  const label = INQUIRY_LABELS[input.kind]
  const lines = [
    label,
    '',
    `Jméno: ${input.name}`,
    `E-mail: ${input.email}`,
    input.phone && `Telefon: ${input.phone}`,
    input.company && `Firma: ${input.company}`,
    input.place && `Místo kurzu: ${input.place}`,
    input.term && `Termín: ${input.term}`,
    input.topics.length > 0 && `Témata: ${input.topics.join(', ')}`,
    '',
    input.message && 'Zpráva:',
    input.message,
    '',
    `Odpovězte přímo na tento e-mail. Přehled zpráv: ${siteUrl}/admin`,
  ].filter((l) => l !== false && l !== undefined) as string[]
  const text = lines.join('\n').replace(/\n{3,}/g, '\n\n')
  return {
    subject: `${label}: ${input.name}`,
    text,
    html: `<pre style="font-family:Arial,sans-serif;font-size:15px;line-height:22px;white-space:pre-wrap;">${esc(text)}</pre>`,
  }
}
