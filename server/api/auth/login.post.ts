interface LoginBody {
  email?: unknown
  password?: unknown
}

interface AdminUserRow {
  id: number
  name: string
  email: string
  password_hash: string
}

/** Přihlášení správce e-mailem a heslem. Max. 5 pokusů za 10 minut z jedné IP. */
export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'login', 5, 10 * 60 * 1000, 'Příliš mnoho pokusů o přihlášení. Zkuste to znovu za 10 minut.')
  const body = (await readBody<LoginBody>(event)) ?? {}
  const email = String(body.email ?? '').trim().toLowerCase()
  const password = String(body.password ?? '')

  if (!email || !password) {
    throw createError({ statusCode: 422, statusMessage: 'Chybí údaje', data: { message: 'Vyplňte e-mail i heslo.' } })
  }

  const user = get<AdminUserRow>('SELECT id, name, email, password_hash FROM admin_users WHERE email = ?', email)
  // I pro neexistující účet ověřujeme heslo, aby se podle doby odpovědi nedalo poznat, který e-mail existuje
  const valid = await verifyAdminPassword(user?.password_hash ?? (await dummyPasswordHash()), password)
  if (!user || !valid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Neplatné přihlášení',
      data: { message: 'E-mail nebo heslo nesouhlasí. Zkontrolujte je a zkuste to znovu.' },
    })
  }

  await setUserSession(event, { user: { id: user.id, name: user.name, email: user.email } })
  return { ok: true }
})
