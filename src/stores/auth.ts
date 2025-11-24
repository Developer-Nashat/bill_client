// auth.ts - Frontend store
import { defineStore } from 'pinia'
import api from '@/utils/api'
import { ref, computed } from 'vue'
import router from '@/router'
import type { AuthenticatedUser } from '@/types/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthenticatedUser | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,
  )
  const error = ref<string | null>(null)
  const loading = ref(false)

  // Computed properties with safe access
  const permissions = computed(() => user.value?.permissions || [])
  const pages = computed(() => user.value?.pages || [])
  const isAuthenticated = computed(() => !!user.value)

  // Safe permission check methods
  const hasPageAccess = (pageName: string): boolean => {
    if (!user.value || !user.value.pages) return false

    return user.value.pages.some((page) => page.NAME === pageName)
  }

  const hasPermission = (
    PAGE_ID: number,
    operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE',
  ): boolean => {
    if (!user.value || !user.value.permissions) return false

    const permission = user.value.permissions.find((p) => p.PAGE_ID === PAGE_ID)
    if (!permission) return false

    switch (operation) {
      case 'SELECT':
        return permission.IS_SEL === 1
      case 'INSERT':
        return permission.IS_INS === 1
      case 'UPDATE':
        return permission.IS_MOD === 1
      case 'DELETE':
        return permission.IS_DEL === 1
      default:
        return false
    }
  }

  const canSelect = (PAGE_ID: number) => hasPermission(PAGE_ID, 'SELECT')
  const canInsert = (PAGE_ID: number) => hasPermission(PAGE_ID, 'INSERT')
  const canUpdate = (PAGE_ID: number) => hasPermission(PAGE_ID, 'UPDATE')
  const canDelete = (PAGE_ID: number) => hasPermission(PAGE_ID, 'DELETE')

  const login = async (credentials: {
    user_id: string
    user_password: string
    branch_no: string
  }) => {
    try {
      loading.value = true
      error.value = null

      // Convert user_id to number for the backend
      const loginData = {
        ...credentials,
        user_id: parseInt(credentials.user_id),
      }

      const response = await api.post('/auth/login', loginData)

      if (response.data.user) {
        // Ensure the user object has the required arrays
        user.value = {
          ...response.data.user,
          permissions: response.data.user.permissions || [],
          pages: response.data.user.pages || [],
        }

        localStorage.setItem('user', JSON.stringify(user.value))

        console.log('Login successful:', response.data)
        console.log("User's accessible pages:", pages.value)

        // Redirect based on user permissions
        redirectAfterLogin()

        return response.data
      } else {
        throw new Error('No user data received')
      }
    } catch (err: any) {
      console.error('Login error:', err)

      // Handle different error response formats
      if (err.response?.data?.message) {
        error.value = err.response.data.message
      } else if (err.response?.data?.error) {
        error.value = err.response.data.error
      } else if (err.message) {
        error.value = err.message
      } else {
        error.value = 'Login failed - Please check your credentials'
      }

      throw error.value
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      console.log('Starting logout process...')

      // Call logout API first
      await api.post(
        '/auth/logout',
        {},
        {
          timeout: 3000,
        },
      )

      console.log('Logout API call successful')
    } catch (err) {
      console.warn('Logout API call had issues, but continuing:', err)
    } finally {
      // Clear local state
      user.value = null
      localStorage.removeItem('user')
      error.value = null

      // Redirect to login page
      router.push('/login')
    }
  }

  // In your auth.ts - improve the checkAuth method
  const checkAuth = async (): Promise<boolean> => {
    try {
      console.log('🔄 Checking authentication status...')
      const response = await api.get('/auth/check-auth')

      if (response.data.authenticated && response.data.user) {
        user.value = {
          ...response.data.user,
          permissions: response.data.user.permissions || [],
          pages: response.data.user.pages || [],
        }
        localStorage.setItem('user', JSON.stringify(user.value))
        console.log('✅ User is authenticated')
        return true
      } else {
        // Clear everything if not authenticated
        user.value = null
        localStorage.removeItem('user')
        console.log('❌ User is not authenticated')
        return false
      }
    } catch (err) {
      console.log('❌ Auth check failed:', err)
      // Clear everything on error
      user.value = null
      localStorage.removeItem('user')
      return false
    }
  }

  const getUserStatus = async (): Promise<boolean> => {
    try {
      const response = await api.get('/auth/status')

      if (response.data) {
        user.value = {
          ...response.data,
          permissions: response.data.permissions || [],
          pages: response.data.pages || [],
        }
        localStorage.setItem('user', JSON.stringify(user.value))
        return true
      }
      return false
    } catch (err) {
      console.log('Failed to get user status:', err)
      return false
    }
  }

  const refreshPermissions = async () => {
    try {
      const response = await api.get('/auth/me')
      if (response.data.user) {
        user.value = {
          ...response.data.user,
          permissions: response.data.user.permissions || [],
          pages: response.data.user.pages || [],
        }
        localStorage.setItem('user', JSON.stringify(user.value))
      }
    } catch (err) {
      console.error('Failed to refresh permissions:', err)
    }
  }

  // Get current user
  const getCurrentUser = async (): Promise<AuthenticatedUser | null> => {
    try {
      const response = await api.get('/auth/me')
      if (response.data.user) {
        user.value = response.data.user
        localStorage.setItem('user', JSON.stringify(user.value))
        return user.value
      }
      return null
    } catch (err) {
      console.error('Failed to get current user:', err)
      return null
    }
  }

  // Helper method to redirect after login based on available pages
  const redirectAfterLogin = () => {
    if (!user.value) {
      router.push('/dashboard')
      return
    }

    // Get redirect URL from query params or use default
    const redirectPath = router.currentRoute.value.query.redirect as string

    if (redirectPath) {
      // Check if user has access to the redirected page
      const route = router.resolve(redirectPath)
      if (route.meta.pageName && hasPageAccess(route.meta.pageName as string)) {
        router.push(redirectPath)
        return
      }
    }

    // Check for accessible pages and redirect accordingly
    if (user.value.pages && user.value.pages.length > 0) {
      const priorityPages = ['dashboard', 'home', 'main']
      const availablePage = priorityPages.find((page) => hasPageAccess(page))

      if (availablePage) {
        router.push(`/${availablePage}`)
        return
      }

      // Redirect to first available page
      const firstPage = user.value.pages[0]
      router.push(`/${firstPage.NAME}`)
      return
    }

    // Default fallback
    router.push('/dashboard')
  }

  // Get user's accessible pages for navigation menu
  const getAccessiblePages = computed(() => {
    return user.value?.pages || []
  })

  // Check if user has any CRUD permission for a specific form
  const hasAnyPermission = (PAGE_ID: number): boolean => {
    if (!user.value || !user.value.permissions) return false
    const permission = user.value.permissions.find((p) => p.PAGE_ID === PAGE_ID)
    return !!(
      permission &&
      (permission.IS_SEL === 1 ||
        permission.IS_INS === 1 ||
        permission.IS_MOD === 1 ||
        permission.IS_DEL === 1)
    )
  }

  return {
    // State
    user,
    error,
    loading,

    // Computed
    permissions,
    pages,
    isAuthenticated,
    getAccessiblePages,
    // Methods
    login,
    logout,
    checkAuth,
    getUserStatus,
    refreshPermissions,
    getCurrentUser,

    // Permission check methods
    hasPageAccess,
    hasPermission,
    canSelect,
    canInsert,
    canUpdate,
    canDelete,
    hasAnyPermission,
  }
})
