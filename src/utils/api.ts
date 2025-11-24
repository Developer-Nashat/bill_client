// utils/api.ts
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Important for session cookies
  timeout: 10000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth headers here if needed
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor for automatic logout on 401/403
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const auth = useAuthStore()

    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log('Authentication error, logging out...')

      // Only logout if not already on login page to avoid infinite loops
      if (router.currentRoute.value.name !== 'Login') {
        await auth.logout()

        // Redirect to login with return url
        if (error.response?.status === 401) {
          router.push({
            path: '/auth/login',
            query: { redirect: router.currentRoute.value.fullPath },
          })
        }
      }
    }

    return Promise.reject(error)
  },
)

export default api
