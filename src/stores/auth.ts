import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { isValidLogin } from '@/lib/rules'

// shortcut: demo login with no server, any well-formed email + 8 characters gets in.
// Replace with a real auth API before any real patient data goes near this app.
export const useAuthStore = defineStore('auth', () => {
  const user = useStorage('medilab:user', '')

  function login(email: string, password: string) {
    if (!isValidLogin(email, password)) return false
    user.value = email.trim()
    return true
  }

  function logout() {
    user.value = ''
  }

  return { user, login, logout }
})
