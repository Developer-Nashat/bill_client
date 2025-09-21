<!-- components/DashboardCard.vue -->
<template>
  <div class="p-6 bg-white border rounded-lg shadow-sm">
    <div class="flex flex-row items-center justify-between space-y-0 pb-2">
      <h3 class="text-sm font-medium text-muted-foreground">{{ title }}</h3>
      <component :is="icon" class="w-4 h-4 text-muted-foreground" />
    </div>
    <div>
      <div class="text-2xl font-bold">{{ value }}</div>
      <p class="text-xs text-muted-foreground">{{ description }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  value: String,
  description: String,
  icon: Object,
})
</script>
