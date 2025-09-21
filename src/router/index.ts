// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
// import LoginView from '@/views/LoginForm.vue'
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
    path: '/',
    // component: MainLayout,
    meta: { requiresAuth: true, layout: 'main' },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: DashboardView,
      },

      {
        path: '/payments',
        name: 'Payments',
        component: () => import('@/views/PaymentView.vue'),
      },

      {
        path: '/import-bill',
        name: 'importBill',
        component: () => import('@/views/imports/BillImportView.vue'),
      },

      {
        path: '/import-period',
        name: 'importPeriod',
        component: () => import('@/views/imports/PeriodImportView.vue'),
      },

      {
        path: '/import-customers',
        name: 'importCustomer',
        component: () => import('@/views/imports/CustomerDetailImportview.vue'),
      },
      {
        path: '/electricity-bills',
        name: 'electricityBills',
        component: () => import('@/views/reports/ElectricityBill.vue'),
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

  // If route requires authentication
  if (to.meta.requiresAuth) {
    // First check local state
    if (!auth.isAuthenticated()) {
      // Try to check with server in case session is still valid
      const isAuthenticated = await auth.checkAuth()
      if (!isAuthenticated) {
        console.log('Not authenticated, redirecting to login')
        next('/login')
        return
      }
    }

    // If we have a user, proceed
    next()
  }
  // If user is already authenticated and trying to access login page
  else if (auth.isAuthenticated() && to.name === 'Login') {
    next('/')
  }
  // For all other cases
  else {
    next()
  }
})

export default router
