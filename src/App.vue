<script setup>
// App.vue
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { Toaster } from './components/ui/sonner'
import 'vue-sonner/style.css'
import MainLayout from './layouts/MainLayout.vue'

// const authStore = useAuthStore()

// Initialize auth store
// authStore.initialize()

const route = useRoute()

const layout = computed(() => {
  switch (route.meta.layout) {
    case 'main':
      return MainLayout
    case 'auth':
    default:
      return AuthLayout
  }
})
</script>

<template>
  <Toaster />

  <component :is="layout">
    <div dir="rtl">
      <router-view />
    </div>
  </component>
</template>

<style></style>
