<template>
  <div>
    <h2>Dashboard</h2>
    <p>Welcome, {{ auth.user?.name }}</p>
    <button @click="auth.logout()">Logout</button>
  </div>
</template>

<script setup type="ts">
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()
</script>
