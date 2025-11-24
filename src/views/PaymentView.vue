<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { ar, se } from 'date-fns/locale'
import { Textarea } from '@/components/ui/textarea'
import paymentService from '@/services/paymentService'
import { useAuthStore } from '@/stores/auth'
import type { CustomerPayment } from '@/types/types'
import { useToast } from '@/composables/useToast'
import type { CustomerDetail } from '@/types/customerDetail'
import type { Bill } from '@/types/Bill'
import billService from '@/services/billService'
import { useRouter } from 'vue-router'

const customers = ref<CustomerDetail[]>([])
const bill = ref<Bill | null>()
let customerPayment = ref<CustomerPayment>()
const contractInput = ref('')
const selectedCustomer = ref<CustomerDetail | null>()
const currentDue = ref(0)
const paidThisMonth = ref(0)
const paymentAmount = ref(0)
const cashierNo = ref(0)
const seq_no = ref(0)
let payments = reactive<CustomerPayment[]>([])
const date = ref(new Date())
const searchTerm = ref('')
const paymentMethod = ref('نقدي')
const paymentAmountRef = ref<HTMLInputElement | null>(null)
const contractInputRef = ref<HTMLInputElement | null>(null)

const loading = ref(false)
const error = ref(null)

const userAuth = useAuthStore()
const { showSuccessToast } = useToast()
const { showInfoToast } = useToast()
const { showErrorToast } = useToast()

const router = useRouter()

onMounted(async () => {
  try {
    loading.value = true

    const res = await paymentService.getMaxSeqNo(userAuth.user.BRANCH_NO)

    seq_no.value = res.data.MAX_SEQ_NO++

    // seq_no.value <= seq ? (seq_no.value = seq + 1) : (seq_no.value = seq_no.value + 1)
  } catch (err) {
    error.value = err.response?.data?.message || 'خطاء في الحصول على المشتركين'
    console.error('خطاء في الحصول على المشتركين:', err)
  } finally {
    loading.value = false
  }
})

// defineExpose({ focus: () => paymentAmountRef.value?.focus() })

// Computed properties
const totalAmount = computed(() => {
  return payments.reduce((sum, p) => sum + (p.PAYMENT_AMOUNT || 0), 0)
})

const address = computed(() => {
  return selectedCustomer.value?.ADD_1 || 'غير متوفر'
})

const filteredPayments = computed(() => {
  return payments.filter(
    (payment) =>
      payment.CONTRACT_NO.toString().includes(searchTerm.value) ||
      (payment.CUSTOMER_NAME && payment.CUSTOMER_NAME.includes(searchTerm.value)),
  )
})

// Methods
const handleFetchCustomer = async () => {
  try {
    const response = await paymentService.getCustomerByContract(
      parseInt(contractInput.value),
      userAuth.user.BRANCH_NO,
    )

    const customer: CustomerDetail = response.data

    if (customer) {
      paymentAmountRef.value?.focus?.()

      const billRes = await billService.getBillsByContractNo(
        userAuth.user.BRANCH_NO,
        customer.CONTRACT_NO,
      )

      bill.value = billRes

      const paymentRes = await paymentService.getPaymentByContract(
        customer.CONTRACT_NO,
        userAuth.user.BRANCH_NO,
      )

      customerPayment = paymentRes.data

      selectedCustomer.value = customer
      paidThisMonth.value = bill.value?.AMT_OF_LAST_PAY ?? 0
      currentDue.value = bill.value?.TOT_AMT_OWED ?? 0

      currentDue.value -= customerPayment?.value?.PAYMENT_AMOUNT ?? 0
    } else {
      selectedCustomer.value = null
      paidThisMonth.value = 0
      currentDue.value = 0
      showErrorToast('لم يتم العثور على المشترك')
    }
  } catch (err: any) {
    console.log('خطاء في الحصول على المشترك:', err)
    error.value = err.response?.data?.message || 'فشل في الحصول على المشترك'
    showErrorToast(error.value ?? 'حدث خطاء ، يرجى المحاولة لاحقًا')
    return null
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleFetchCustomer()
  }
}

const handleAddPayment = async () => {
  if (!selectedCustomer.value || !paymentAmount.value) return
  try {
    seq_no.value++

    const newPayment: CustomerPayment = {
      CUSTOMER_PAYMENT_ID: `RCP-${Date.now().toString().slice(-6)}`,
      CONTRACT_NO: selectedCustomer.value.CONTRACT_NO,
      PAYMENT_DATE: format(new Date(date.value), 'yyyy-MM-dd HH:mm:ss'),
      PAYMENT_AMOUNT: paymentAmount.value,
      SEQ_NO: seq_no.value,
      CASHIER_NO: userAuth.user.CASHIER_NO || 0,
      ISPAID: 1,
      ISPARTIAL: paymentAmount.value < currentDue.value ? 1 : 0,
      BRANCH_NO: selectedCustomer.value.BRANCH_NO,
      CUSTOMER_NAME: selectedCustomer.value.NAME,
      READER_ROUTE_NO: selectedCustomer.value.READER_ROUTE_NO,
      AREA_CODE: selectedCustomer.value.AREA_CODE,
      CUR_EXTRA_AMT4: bill.value?.CUR_EXTRA_AMT4 ?? 0,
      TARRIFF_NO: selectedCustomer.value.TYPE_OF_CUSTOMER,
      TYPE_NAME: selectedCustomer.value.TYPE_NAME,
      BRANCH_NAME: selectedCustomer.value.BRANCH_NAME,
    }

    payments.push(newPayment)

    // const response = await paymentService.createPayment(newPayment)
    // return response.data

    // Reset fields
    selectedCustomer.value = null
    contractInput.value = ''
    paidThisMonth.value = 0
    currentDue.value = 0
    paymentAmount.value = 0

    // Focus contract input field
    setTimeout(() => {
      contractInputRef.value?.focus?.()
    }, 100)
  } catch (err: any) {
    error.value = err.response?.data?.message || 'فشل في حفظ التسديد'
    console.error('خطاء في  حفظ التسديد:', err)
    throw err
  }
}

const handleSaveAll = async () => {
  try {
    const response = await paymentService.batchCreatePayments(payments)
    payments.splice(0, payments.length) // Clear after successful save

    showSuccessToast('تم حفظ التسديدات بنجاح')

    console.log('response.data: ', response.data)

    router.push({
      name: 'PrintElectricityBill',
      state: { payments: response.data },
    })

    // return response.data
  } catch (err: any) {
    error.value = err.response?.data?.message || 'فشل في حفظ التسديدات'
    showErrorToast(error.value ?? 'حدث خطاء ، يرجى المحاولة لاحقًا')
    console.log('خطاء في حفظ التسديدات:', error.value)
    throw err
  }
}

const handleRemovePayment = (index: number) => {
  payments.splice(index, 1)
}
</script>

<template>
  <div class="p-2 space-y-6" dir="rtl">
    <div class="bg-white rounded-lg shadow-md p-6">
      <h1 class="text-2xl font-bold text-right pb-6 border-b border-gray-200">
        تحصيل فواتير الكهرباء
      </h1>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <!-- Customer Information -->
        <div class="bg-gray-50 p-4 rounded-lg">
          <h2 class="text-lg font-semibold mb-4">بيانات المشترك</h2>

          <div class="grid grid-cols-1 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1"> رقم المشترك </label>
              <div class="flex gap-2">
                <Input
                  ref="contractInputRef"
                  type="number"
                  placeholder="أدخل رقم العقد"
                  v-model="contractInput"
                  @keydown="handleKeyDown"
                  class="flex-1"
                />
                <Button @click="handleFetchCustomer" class="bg-indigo-600 hover:bg-indigo-700">
                  بحث
                </Button>
              </div>
            </div>

            <template v-if="selectedCustomer">
              <!-- <div class="grid grid-cols-2 gap-4"> -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1"> اسم المشترك </label>
                <Input v-model="selectedCustomer.NAME" disabled :loading="!selectedCustomer" />
              </div>

              <div class="flex justify-between">
                <div class="w-full ml-4">
                  <label class="block text-sm font-medium text-gray-700 mb-1"> التعرفة </label>
                  <Input
                    v-model="selectedCustomer.TYPE_NAME"
                    disabled
                    :loading="!selectedCustomer"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1"> الضريبة </label>
                  <Input v-model="bill.CUR_EXTRA_AMT4" disabled :loading="!selectedCustomer" />
                </div>
              </div>
              <!-- <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1"> رقم الجوال </label>
                  <Input :value="selectedCustomer.ph || 'غير متوفر'" disabled />
                </div> -->
              <!-- </div> -->

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1"> العنوان </label>
                <Textarea v-model="address" disabled />
              </div>
            </template>
          </div>
        </div>

        <!-- Payment Information -->
        <div class="bg-gray-50 p-4 rounded-lg">
          <h2 class="text-lg font-semibold mb-4">بيانات التحصيل</h2>

          <div class="grid grid-cols-1 gap-4">
            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  المبلغ المدفوع هذا الشهر
                </label>
                <Input :value="paidThisMonth.toLocaleString()" disabled />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1"> المبلغ المتبقي </label>
                <Input :value="currentDue.toLocaleString()" disabled />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1"> مبلغ التحصيل </label>
                <Input
                  type="number"
                  ref="paymentAmountRef"
                  v-model="paymentAmount"
                  placeholder="أدخل المبلغ"
                  @keydown.enter="handleAddPayment"
                />
              </div>
            </div>

            <Button
              class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-lg mt-2"
              @click="handleAddPayment"
              :disabled="!selectedCustomer || !paymentAmount"
            >
              إضافة تحصيل
            </Button>
          </div>
        </div>
      </div>

      <!-- Payments Table -->
      <div class="mt-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold">سجل التحصيلات</h2>
          <div class="w-64">
            <Input placeholder="ابحث برقم العقد أو الاسم" v-model="searchTerm" />
          </div>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader class="bg-indigo-50">
              <TableRow>
                <TableHead class="w-[100px]">رقم الإيصال</TableHead>
                <TableHead>رقم العقد</TableHead>
                <TableHead>اسم المشترك</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>المبلغ</TableHead>
                <!-- <TableHead>طريقة الدفع</TableHead> -->
                <TableHead>الحالة</TableHead>
                <TableHead class="text-center">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(p, index) in filteredPayments" :key="index">
                <TableCell class="font-medium">
                  {{ p.CUSTOMER_PAYMENT_ID }}
                </TableCell>
                <TableCell>{{ p.CONTRACT_NO }}</TableCell>
                <TableCell>{{ p.CUSTOMER_NAME }}</TableCell>
                <TableCell>
                  {{ format(p.PAYMENT_DATE, 'yyyy-MM-dd', { locale: ar }) }}
                </TableCell>
                <TableCell>{{ p.PAYMENT_AMOUNT?.toLocaleString() }}</TableCell>
                <!-- <TableCell>{{ paymentMethod }}</TableCell> -->
                <TableCell>
                  <Badge :variant="p.ISPARTIAL ? 'secondary' : 'default'">
                    {{ p.ISPARTIAL ? 'جزئي' : 'كامل' }}
                  </Badge>
                </TableCell>
                <TableCell class="text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    class="text-red-600 hover:text-red-800"
                    @click="() => handleRemovePayment(index)"
                  >
                    حذف
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="filteredPayments.length === 0">
                <TableCell colspan="8" class="text-center py-8 text-gray-500">
                  لا توجد تحصيلات مسجلة
                </TableCell>
              </TableRow>
            </TableBody>
            <TableFooter class="bg-indigo-50">
              <TableRow>
                <TableCell colspan="3" class="font-bold"> الإجمالي </TableCell>
                <TableCell colspan="2" class="font-bold">
                  عدد التحصيلات: {{ filteredPayments.length }}
                </TableCell>
                <TableCell colspan="3" class="font-bold">
                  إجمالي المبالغ: {{ totalAmount.toLocaleString() }} ريال
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>

        <div class="flex justify-end mt-6">
          <Button
            class="py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-lg px-8"
            @click="handleSaveAll"
            :disabled="payments.length === 0"
          >
            حفظ التحصيلات وطباعة الإيصالات
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
