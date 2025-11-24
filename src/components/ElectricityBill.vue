<!-- W: 10.400 cm , H:12.000 cm -->

<script setup lang="ts">
import type { CustomerPayment } from '@/types/types'
import { onMounted, ref } from 'vue'
import { convertWithCurrency } from '@/utils/ArabicToWord'

const payments = ref<CustomerPayment[]>([])

const props = defineProps<{
  customerPayments: CustomerPayment[]
}>()

onMounted(() => {
  // Access router state
  const state = history.state
  if (state?.payments) {
    payments.value = state.payments
  }
})

const formatDateMixed = (date: Date) => {
  const month = date.getMonth()
  const year = date.getFullYear()

  const arabicMonths = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ]

  return `/${year}/${arabicMonths[month]}`
}
</script>

<template>
  <div class="bill-container">
    <div class="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <!-- Customer Information -->
      <div
        v-for="customerPayment in payments"
        :key="customerPayment.CUSTOMER_PAYMENT_ID.toString()"
      >
        <div class="mb-6 border-2 border-red-400 rounded-lg p-4">
          <h2
            class="text-lg font-semibold text-red-600 mb-3 border-b border-red-300 pb-2 text-center"
          >
            المؤسسة العامة للكهرباء
          </h2>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-red-600 font-medium">المنطقة</label>
              <p class="text-gray-700">{{ customerPayment.BRANCH_NAME }}</p>
            </div>

            <div>
              <label class="text-red-600 font-medium">القسم</label>
              <p class="text-gray-700">{{ customerPayment.AREA_CODE }}</p>
            </div>

            <div>
              <label class="text-red-600 font-medium">شهر التحصيل</label>
              <p class="text-gray-700">
                {{ formatDateMixed(new Date(customerPayment.PAYMENT_DATE)) }}
              </p>
            </div>

            <div>
              <label class="text-red-600 font-medium">Contract Number:</label>
              <p class="text-gray-700">{{ customerPayment.CONTRACT_NO }}</p>
            </div>
            <div>
              <label class="text-red-600 font-medium">Customer Name:</label>
              <p class="text-gray-700">{{ customerPayment.CUSTOMER_NAME }}</p>
            </div>
            <!-- <div>
            <label class="text-red-600 font-medium">القسم</label>
            <p class="text-gray-700">{{ customerPayment.READER_ROUTE_NO }}</p>
          </div> -->

            <!-- <div>
            <label class="text-red-600 font-medium">Tarriff Number:</label>
            <p class="text-gray-700">{{ customerPayment.TARRIFF_NO }}</p>
          </div> -->

            <div>
              <label class="text-red-600 font-medium">Tarriff Name:</label>
              <p class="text-gray-700">{{ customerPayment.TYPE_NAME }}</p>
            </div>

            <!-- <div>
            <label class="text-red-600 font-medium">Balance:</label>
            <p class="text-gray-700">{{ customerPayment.CURRENT_DUE }}</p>
          </div> -->

            <div>
              <label class="text-red-600 font-medium">Paid Amount:</label>
              <p class="text-gray-700">
                {{ Number(customerPayment.PAYMENT_AMOUNT).toLocaleString() }}
              </p>
            </div>

            <div>
              <label class="text-red-600 font-medium">Sequence Number:</label>
              <p class="text-gray-700">{{ customerPayment.SEQ_NO }}</p>
            </div>

            <div class="col-span-2">
              <label class="text-red-600 font-medium">أجمالي المبلغ</label>
              <p class="text-gray-700">
                {{ convertWithCurrency(customerPayment.PAYMENT_AMOUNT ?? 0, 'YER') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bill-container {
  width: 100%;
  background: white;
}

.bill-content {
  border: 2px solid #f87171;
  border-radius: 0.5rem;
  padding: 1rem;
}

.bill-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #dc2626;
  margin-bottom: 0.75rem;
  border-bottom: 1px solid #fca5a5;
  padding-bottom: 0.5rem;
  text-align: center;
}

@media print {
  .bill-container {
    width: 100% !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }

  .bill-content {
    border: 2px solid #000 !important;
    margin: 0 !important;
    box-shadow: none !important;
  }

  /* Ensure text is black for printing */
  *:not h2 {
    color: black !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Red labels for print */
  label {
    color: #dc2626 !important;
  }
}
</style>
