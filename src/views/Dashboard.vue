<!-- views/Dashboard.vue -->
<script setup>
import DashboardCard from '@/components/DashboardCard.vue'
import Chart from '@/components/Chart.vue'
import RecentSales from '@/components/RecentSales.vue'
</script>

<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <DashboardCard
        title="Total Revenue"
        value="$45,231.89"
        description="+20.1% from last month"
        icon="{DollarSign}"
      />
      <DashboardCard
        title="Subscriptions"
        value="+2350"
        description="+180.1% from last month"
        icon="{Users}"
      />
      <DashboardCard
        title="Sales"
        value="+12,234"
        description="+19% from last month"
        icon="{CreditCard}"
      />
      <DashboardCard
        title="Active Now"
        value="+573"
        description="+201 since last hour"
        icon="{Activity}"
      />
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-7">
      <div class="col-span-4 p-6 bg-white border rounded-lg shadow-sm">
        <h3 class="text-lg font-semibold">Overview</h3>
        <Chart />
      </div>

      <div class="col-span-3 p-6 bg-white border rounded-lg shadow-sm">
        <h3 class="text-lg font-semibold">Recent Sales</h3>
        <p class="text-sm text-muted-foreground">You made 265 sales this month.</p>
        <RecentSales />
      </div>
    </div>
  </div>
</template>
