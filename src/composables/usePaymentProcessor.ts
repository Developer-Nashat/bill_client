import { ref, computed } from 'vue'
import { type CustomerPayment, type ProcessPaymentResponse } from '@/types/types'
import { MasterDailyPaymentsApi } from '@/services/MasterDailyPaymentService'

export function usePaymentProcessor() {
  const payments = ref<CustomerPayment[]>([])
  const branchNo = ref<number>(1)
  const connString = ref<string>('')
  const processing = ref<boolean>(false)
  const result = ref<ProcessPaymentResponse | null>(null)
  const error = ref<string | null>(null)

  const totalAmount = computed(() => {
    return payments.value.reduce((sum, payment) => sum + (payment.PAYMENT_AMOUNT || 0), 0)
  })

  const paymentCount = computed(() => payments.value.length)

  const canProcess = computed(() => {
    return payments.value.length > 0 && branchNo.value > 0 && !processing.value
  })

  const reset = () => {
    payments.value = []
    result.value = null
    error.value = null
  }

  const processPayments = async () => {
    if (!canProcess.value) return

    processing.value = true
    error.value = null

    try {
      const request = {
        payments: payments.value,
        branch_no: branchNo.value,
        connString: connString.value,
      }

      result.value = await MasterDailyPaymentsApi.processDailyPayments(request)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An unknown error occurred'
      console.error('Payment processing failed:', err)
    } finally {
      processing.value = false
    }
  }

  const addSampleData = () => {
    const samplePayments: CustomerPayment[] = Array.from({ length: 78 }, (_, i) => ({
      CUSTOMER_PAYMENT_ID: `CP${(i + 1).toString().padStart(3, '0')}`,
      CONTRACT_NO: 10000 + i,
      PAYMENT_DATE: new Date().toISOString().split('T')[0],
      PAYMENT_AMOUNT: 500 + i * 10,
      SEQ_NO: i + 1,
      CASHIER_NO: i % 3 === 0 ? 101 : 102,
      ISPAID: 1,
      ISPARTIAL: i % 10 === 0 ? 1 : 0,
      BRANCH_NO: branchNo.value,
    }))

    payments.value = samplePayments
  }

  const uploadPaymentsFile = (event: Event) => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const parsedPayments = JSON.parse(content) as CustomerPayment[]

        if (Array.isArray(parsedPayments)) {
          payments.value = parsedPayments
          error.value = null
        } else {
          throw new Error('Invalid file format: expected array of payments')
        }
      } catch (err) {
        error.value = 'Failed to parse file. Please ensure it contains valid JSON payment data.'
      }
    }
    reader.readAsText(file)
  }

  return {
    // State
    payments,
    branchNo,
    connString,
    processing,
    result,
    error,

    // Computed
    totalAmount,
    paymentCount,
    canProcess,

    // Methods
    processPayments,
    reset,
    addSampleData,
    uploadPaymentsFile,
  }
}
