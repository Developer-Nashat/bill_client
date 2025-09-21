import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import axios from 'axios'

const api = axios.create({
  // baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  baseURL: '/api',
  withCredentials: true, // Important for session cookies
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

// axios interceptor for automatic logout on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const auth = useAuthStore()
      // Only logout if not already on login page to avoid infinite loops
      if (router.currentRoute.value.name !== 'Login') {
        await auth.logout()
      }
    }
    return Promise.reject(error)
  },
)

export default api
