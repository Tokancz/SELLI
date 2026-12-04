/** Stránky administrace jen pro přihlášené; ostatní přesměruje na přihlášení (a po něm zpět). */
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo({ path: '/admin/prihlaseni', query: to.fullPath !== '/admin' ? { zpet: to.fullPath } : {} })
  }
})
