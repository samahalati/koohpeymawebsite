import type { Credentials, Registration, User } from '~/types/shop'

export const useSessionStore = defineStore('session', () => {
  const user = ref<User | null>(null), isKnown = ref(false)
  const { $shop } = useNuxtApp()

  async function refresh() {
    user.value = await $shop.session().catch(() => null)
    isKnown.value = true
  }
  const login = async (credentials: Credentials) => { user.value = await $shop.login(credentials) }
  const register = async (registration: Registration) => { user.value = await $shop.register(registration) }
  const rename = async (full_name: string) => { user.value = await $shop.updateProfile({ full_name }) }
  const logout = async () => {
    await $shop.logout()
    user.value = null
  }
  /** Staff work in the panel; everyone else has a page of their own. */
  const home = computed(() => (!user.value ? '/login' : user.value.is_staff ? '/panel' : '/account'))
  return { user, home, isKnown, refresh, login, register, rename, logout }
})
