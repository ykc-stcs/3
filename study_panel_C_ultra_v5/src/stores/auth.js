
import { defineStore } from 'pinia'

const USERS_KEY = 'sp_users_v5'
const CURRENT_KEY = 'sp_current_user_v5'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: localStorage.getItem(CURRENT_KEY) || ''
  }),
  actions: {
    login(username, password) {
      const trimmed = (username || '').trim()
      if (!trimmed || !password) {
        throw new Error('用户名和密码不能为空')
      }
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}')
      if (!users[trimmed]) {
        users[trimmed] = password
        localStorage.setItem(USERS_KEY, JSON.stringify(users))
      } else if (users[trimmed] !== password) {
        throw new Error('密码错误')
      }
      this.currentUser = trimmed
      localStorage.setItem(CURRENT_KEY, trimmed)
    },
    logout() {
      this.currentUser = ''
      localStorage.removeItem(CURRENT_KEY)
    }
  }
})
