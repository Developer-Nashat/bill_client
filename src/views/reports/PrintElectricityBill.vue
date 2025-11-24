<script setup lang="ts">
import ElectricityBill from '@/components/ElectricityBill.vue'
import EmptyLayout from '@/layouts/EmptyLayout.vue' // Make sure path is correct
import type { CustomerPayment } from '@/types/types'
import { onMounted, ref } from 'vue'

const payments = ref<CustomerPayment[]>([])

onMounted(() => {
  const state = history.state
  if (state?.payments) {
    payments.value = state.payments
    console.log('Payments loaded for print:', payments.value)
  } else {
    console.warn('No payments found in router state')
  }
})
</script>

<template>
  <EmptyLayout>
    <ElectricityBill :customerPayments="payments" />
  </EmptyLayout>
</template>

<style>
@media print {
  /* Reset body margins */
  body {
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }

  @page {
    /* size: 10cm 12cm !important; */
    size: A4;
    margin: 0 !important;
    padding: 0 !important;
    header: none !important;
    footer: none !important;
  }

  /* Hide everything except our bill content */
  body * {
    visibility: hidden;
  }

  .print-container,
  .print-container * {
    visibility: visible;
  }

  .print-container {
    position: absolute;
    left: 0;
    top: 0;
    width: 100% !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }

  /* Ensure no page breaks inside */
  .print-container {
    page-break-inside: avoid;
    break-inside: avoid;
  }
}
</style>
<!-- <style>
@media print {
  /* Hide everything */
  body * {
    display: none !important;
  }

  /* Show only print-container and its children */
  .print-container,
  .print-container * {
    display: block !important;
    visibility: visible !important;
  }

  .print-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    margin: 0;
    padding: 20px;
    background: white;
    z-index: 9999;
  }
}
</style> -->
