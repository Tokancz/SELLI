// Údaje přihlášeného správce v session (nuxt-auth-utils). Session cookie je šifrovaná, ale nedávat sem nic tajného.
declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    email: string
  }
}

export {}
