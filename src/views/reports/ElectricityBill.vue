<!-- W: 10.400 cm , H:12.000 cm -->

<script setup lang="ts">
import type { CustomerPayment } from '@/types/types'
import { computed, reactive } from 'vue'

interface ChargeItem {
  description: string
  amount: number
}

interface ElectricityBill {
  accountNumber: string
  customerName: string
  address: string
  meterNumber: string
  billingPeriod: string
  previousReading: number
  currentReading: number
  unitsConsumed: number
  charges: ChargeItem[]
  dueDate: string
}

const props = defineProps<{
  customerPayments: Array<CustomerPayment>
}>()

const billData = reactive<ElectricityBill>({
  accountNumber: 'ACC-2024-001234',
  customerName: 'John Doe',
  address: '123 Main Street, City, State 12345',
  meterNumber: 'MTR-567890',
  billingPeriod: 'Jan 1, 2024 - Jan 31, 2024',
  previousReading: 1250,
  currentReading: 1450,
  unitsConsumed: 200,
  charges: [
    { description: 'Energy Charge (200 kWh @ $0.15)', amount: 30.0 },
    { description: 'Service Fee', amount: 15.0 },
    { description: 'Tax (8%)', amount: 3.6 },
    { description: 'Regulatory Charge', amount: 2.5 },
  ],
  dueDate: 'February 15, 2024',
})

// Calculate total amount
const totalAmount = computed(() => {
  return billData.charges.reduce((total, charge) => total + charge.amount, 0)
})

// Calculate units consumed
billData.unitsConsumed = computed(() => {
  return billData.currentReading - billData.previousReading
}).value
</script>

<template>
  <div class="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
    <!-- Header -->
    <div class="text-center mb-6 border-b-2 border-red-500 pb-4">
      <h1 class="text-2xl font-bold text-red-600">ELECTRICITY BILL</h1>
      <p class="text-red-500 mt-2">Power Distribution Company Ltd.</p>
    </div>

    <!-- Customer Information -->
    <div v-for="customerPayment in customerPayments" :key="customerPayment.CONTRACT_NO">
      <div class="mb-6 border-2 border-red-400 rounded-lg p-4">
        <h2 class="text-lg font-semibold text-red-600 mb-3 border-b border-red-300 pb-2">
          Customer Information
        </h2>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-red-600 font-medium">Contract Number:</label>
            <p class="text-gray-700">{{ customerPayment.CONTRACT_NO }}</p>
          </div>
          <div>
            <label class="text-red-600 font-medium">Customer Name:</label>
            <p class="text-gray-700">{{ customerPayment.CUSTOMER_NAME }}</p>
          </div>
          <div>
            <label class="text-red-600 font-medium">Address:</label>
            <p class="text-gray-700">{{ customerPayment.ADDRESS }}</p>
          </div>

          <div>
            <label class="text-red-600 font-medium">Tarriff Number:</label>
            <p class="text-gray-700">{{ customerPayment.TARRIFF_NO }}</p>
          </div>

          <div>
            <label class="text-red-600 font-medium">Sequence Number:</label>
            <p class="text-gray-700">{{ customerPayment.SEQ_NO }}</p>
          </div>

          <div>
            <label class="text-red-600 font-medium">Tarriff Name:</label>
            <p class="text-gray-700">{{ customerPayment.TYPE_NAME }}</p>
          </div>

          <div>
            <label class="text-red-600 font-medium">Balance:</label>
            <p class="text-gray-700">{{ customerPayment.CURRENT_DUE }}</p>
          </div>

          <div>
            <label class="text-red-600 font-medium">Paid Amount:</label>
            <p class="text-gray-700">{{ customerPayment.PAYMENT_AMOUNT }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Billing Details -->
    <div class="mb-6 border-2 border-red-400 rounded-lg p-4">
      <h2 class="text-lg font-semibold text-red-600 mb-3 border-b border-red-300 pb-2">
        Billing Details
      </h2>
      <div class="space-y-2">
        <div class="flex justify-between">
          <label class="text-red-600 font-medium">Billing Period:</label>
          <span class="text-gray-700">{{ billData.billingPeriod }}</span>
        </div>
        <div class="flex justify-between">
          <label class="text-red-600 font-medium">Previous Reading:</label>
          <span class="text-gray-700">{{ billData.previousReading }} kWh</span>
        </div>
        <div class="flex justify-between">
          <label class="text-red-600 font-medium">Current Reading:</label>
          <span class="text-gray-700">{{ billData.currentReading }} kWh</span>
        </div>
        <div class="flex justify-between">
          <label class="text-red-600 font-medium">Units Consumed:</label>
          <span class="text-gray-700">{{ billData.unitsConsumed }} kWh</span>
        </div>
      </div>
    </div>

    <div class="mb-6 border-2 border-red-400 rounded-lg p-4">
      <h2 class="text-lg font-semibold text-red-600 mb-3 border-b border-red-300 pb-2">
        Charges Breakdown
      </h2>
      <div class="space-y-2">
        <div v-for="(charge, index) in billData.charges" :key="index" class="flex justify-between">
          <label class="text-red-600">{{ charge.description }}:</label>
          <span class="text-gray-700">${{ charge.amount.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <!-- Total Amount -->
    <div class="border-2 border-red-400 rounded-lg p-4 bg-red-50">
      <div class="flex justify-between items-center">
        <label class="text-xl font-bold text-red-600">TOTAL AMOUNT DUE:</label>
        <span class="text-2xl font-bold text-red-700">${{ totalAmount.toFixed(2) }}</span>
      </div>
    </div>

    <!-- Payment Information -->
    <div class="mt-6 border-2 border-red-400 rounded-lg p-4">
      <h2 class="text-lg font-semibold text-red-600 mb-3 border-b border-red-300 pb-2">
        Payment Information
      </h2>
      <p class="text-red-600 mb-2">Due Date: {{ billData.dueDate }}</p>
      <p class="text-sm text-red-500">
        Please make payment before the due date to avoid late fees.
      </p>
    </div>

    <!-- Footer -->
    <div class="mt-6 text-center border-t-2 border-red-500 pt-4">
      <p class="text-red-500 text-sm">Thank you for choosing our services!</p>
      <p class="text-red-400 text-xs mt-1">Customer Service: 1-800-ELECTRIC</p>
    </div>
  </div>
</template>

<style scoped>
/* Additional custom styles if needed */
:deep() {
  /* Ensure all labels and titles are red */
  label {
    color: #dc2626;
  }

  /* Ensure all borders are red */
  .border-red-400 {
    border-color: #f87171;
  }

  .border-red-500 {
    border-color: #ef4444;
  }

  .border-red-300 {
    border-color: #fca5a5;
  }
}
</style>
