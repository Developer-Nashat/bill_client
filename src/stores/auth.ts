import { defineStore } from 'pinia'
import api from '@/utils/api'
import { ref } from 'vue'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null)
  const error = ref(null)
  const loading = ref(false)

  const login = async (credentials: {
    user_id: string
    user_password: string
    branch_no: string
  }) => {
    try {
      loading.value = true
      const response = await api.post('/login', credentials, {
        withCredentials: true, // Important for sending cookies
      })

      user.value = response.data.user
      localStorage.setItem('user', JSON.stringify(user.value))
      return response.data
    } catch (err: any) {
      console.error('Login error:', err)
      error.value = err.response?.data?.message || 'Login failed'
      throw error
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await api.post('/logout', {}, { withCredentials: true })
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      user.value = null
      localStorage.removeItem('user')
      router.push('/login')
    }
  }

  const checkAuth = async () => {
    try {
      const response = await api.get('/check-auth', { withCredentials: true })
      user.value = response.data.user
      localStorage.setItem('user', JSON.stringify(user.value))
      return true
    } catch (err) {
      user.value = null
      localStorage.removeItem('user')
      return false
    }
  }

  const isAuthenticated = () => !!user.value

  return { user, error, loading, login, logout, checkAuth, isAuthenticated }
})
