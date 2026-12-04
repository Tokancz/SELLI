import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import nodemailer, { type Transporter } from 'nodemailer'

export interface MailMessage {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

let transporter: Transporter | null = null

/**
 * Odeslání e-mailu přes SMTP. Bez nastaveného NUXT_MAIL_HOST se e-mail jen vypíše do konzole
 * a ve vývoji uloží do .data/mail/, ať jde šablona zkontrolovat v prohlížeči.
 */
export async function sendMail(message: MailMessage): Promise<void> {
  const { mail } = useRuntimeConfig()

  if (!mail.host) {
    console.info(`[mail] (bez SMTP) Komu: ${message.to} | Předmět: ${message.subject}`)
    if (import.meta.dev) {
      const dir = join(process.cwd(), '.data', 'mail')
      mkdirSync(dir, { recursive: true })
      const file = join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.html`)
      writeFileSync(file, message.html)
      console.info(`[mail] náhled: ${file}`)
    }
    return
  }

  transporter ??= nodemailer.createTransport({
    host: mail.host,
    port: Number(mail.port),
    secure: String(mail.secure) === 'true',
    auth: mail.user ? { user: mail.user, pass: mail.pass } : undefined,
  })

  await transporter.sendMail({
    from: mail.from,
    to: message.to,
    replyTo: message.replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
  })
}
