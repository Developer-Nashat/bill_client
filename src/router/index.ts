// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '@/views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginForm.vue'),
    meta: { layout: 'auth', requiresGuest: true },
  },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: () => import('@/views/UnauthorizedView.vue'),
    meta: { layout: 'auth' },
  },
  {
    path: '/',
    meta: { requiresAuth: true, layout: 'main' },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: DashboardView,
        meta: { pageName: 'dashboard' },
      },
      {
        path: '/payments',
        name: 'Payments',
        component: () => import('@/views/PaymentView.vue'),
        meta: { pageName: 'payments' },
      },
      {
        path: '/import-bill',
        name: 'importBill',
        component: () => import('@/views/imports/BillImportView.vue'),
        meta: { pageName: 'import-bill' },
      },
      {
        path: '/import-period',
        name: 'importPeriod',
        component: () => import('@/views/imports/PeriodImportView.vue'),
        meta: { pageName: 'import-period' },
      },
      {
        path: '/import-customers',
        name: 'importCustomer',
        component: () => import('@/views/imports/CustomerDetailImportview.vue'),
        meta: { pageName: 'import-customers' },
      },
      {
        path: '/import-cashiers',
        name: 'importCashier',
        component: () => import('@/views/imports/CashierImportview.vue'),
        meta: { pageName: 'import-cashiers' },
      },
      {
        path: '/process-payment',
        name: 'processPayment',
        component: () => import('@/views/ProcessPayment.vue'),
        meta: { pageName: 'process-payment' },
      },
      {
        path: '/export-payment',
        name: 'exportPayment',
        component: () => import('@/views/exports/ExportMasterDailyPayment.vue'),
        meta: { pageName: 'export-payment' },
      },
      {
        path: '/electricity-bill',
        name: 'PrintElectricityBill',
        component: () => import('@/views/reports/PrintElectricityBill.vue'),
        meta: { layout: 'EmptyLayout', pageName: 'electricity-bill' },
      },
      {
        path: '/users',
        name: 'Users',
        component: () => import('@/views/User.vue'),
        meta: { pageName: 'users' },
      },

      {
        path: '/UserPermissions',
        name: 'UserPermissions',
        component: () => import('@/views/UserPermissions.vue'),
        meta: { pageName: 'UserPermissions' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  console.log('🔐 Navigation to:', to.path)
  console.log('📊 Initial auth state:', auth.isAuthenticated)

  // For routes that require authentication
  if (to.meta.requiresAuth) {
    console.log('🛡️ Route requires authentication')

    // Always check with server first to ensure fresh auth state
    const isAuthenticated = await auth.checkAuth()
    console.log('🔍 Server auth check result:', isAuthenticated)

    if (!isAuthenticated) {
      console.log('❌ Not authenticated, redirecting to login')
      return next({
        path: '/login',
        query: { redirect: to.fullPath },
      })
    }

    // Now check page authorization
    if (to.meta.pageName) {
      console.log('📄 Checking page access for:', to.meta.pageName)
      const hasAccess = auth.hasPageAccess(to.meta.pageName as string)
      console.log('🔑 Page access result:', hasAccess)

      if (!hasAccess) {
        console.warn('🚫 No page access, redirecting to unauthorized')
        return next('/unauthorized')
      }
    }

    console.log('✅ Access granted')
    return next()
  }

  // For login page - redirect if already authenticated
  if (to.meta.requiresGuest) {
    console.log('👤 Route requires guest')

    // Check if user is already authenticated
    const isAuthenticated = await auth.checkAuth()
    console.log('🔍 Guest route auth check:', isAuthenticated)

    if (isAuthenticated) {
      console.log('✅ User already authenticated, redirecting from login')
      const redirectPath = (from.query.redirect as string) || '/dashboard'
      return next(redirectPath)
    }

    console.log('👋 Allowing access to login page')
    return next()
  }

  // For unauthorized page and other public routes
  console.log('🌐 Public route, allowing access')
  next()
})

export default router
