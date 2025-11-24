<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { useToast } from '@/composables/useToast'
import type {
  PaymentGroup,
  Branch,
  CustomerPayment,
  PaymentSearchParams,
  ProcessPaymentResponse,
} from '@/types/types'
import {
  Check,
  ChevronsUpDown,
  Loader2,
  Upload,
  FileText,
  Search,
  Calendar,
  MapPin,
  Building,
  Download,
  RefreshCw,
} from 'lucide-vue-next'

import { cn } from '@/lib/utils'

import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { string, z } from 'zod'
import MasterDailyPaymentService from '@/services/MasterDailyPaymentService'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox'
import branchService from '@/services/branchService'
import paymentService from '@/services/paymentService'

// Reactive state
const isLoading = ref(false)
const isProcessing = ref(false)
const isSearching = ref(false)
const errorMessage = ref('')
const branches = ref<Branch[]>([])
const selectedBranch = ref<Branch | null>(null)
const processedResult = ref<ProcessPaymentResponse | null>(null)
const customerPayments = ref<CustomerPayment[]>([])

const paymentGroup = ref<PaymentGroup | null>(null)

// Search parameters
const searchParams = reactive<PaymentSearchParams>({
  branch_no: 0,
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date().toISOString().split('T')[0],
  contract_no: undefined,
  cashier_no: undefined,
})

// Connection data
const connectionData = reactive({
  user: '',
  password: '',
  connectionString: '',
})

// Form schema
const formSchema = toTypedSchema(
  z.object({
    BRANCH_NAME: z.string().refine((val) => !!val, {
      message: 'الرجاء اختيار فرع',
    }),
    BRANCH_NO: z.number().refine((val) => !!val, {
      message: 'الرجاء اختيار فرع',
    }),
  }),
)

const { setFieldValue, values } = useForm({
  validationSchema: formSchema,
  initialValues: {
    BRANCH_NAME: '',
    BRANCH_NO: 0,
  },
})

const { showSuccessToast, showErrorToast, showInfoToast } = useToast()

// Computed properties
const paymentCount = computed(() => customerPayments.value.length)
const totalAmount = computed(() => {
  return customerPayments.value.reduce((sum, payment) => sum + (payment.PAYMENT_AMOUNT || 0), 0)
})
const estimatedGroups = computed(() => Math.ceil(paymentCount.value / 25))

// Lifecycle
onMounted(async () => {
  try {
    isLoading.value = true
    const response = await branchService.getBranchesByUser()
    branches.value = response.data

    // Set default dates (today)
    const today = new Date().toISOString().split('T')[0]
    searchParams.start_date = today
    searchParams.end_date = today
  } catch (err) {
    const error = err as any
    errorMessage.value = error.response?.data?.message || 'Failed to load branches'
    showErrorToast(errorMessage.value)
  } finally {
    isLoading.value = false
  }
})

// Methods

const branchesArray = computed(() => {
  if (Array.isArray(branches.value)) {
    return branches.value
  } else if (branches.value && typeof branches.value === 'object') {
    return [branches.value]
  } else {
    return []
  }
})

const handleBranchSelect = (branch: Branch) => {
  selectedBranch.value = branch
  setFieldValue('BRANCH_NAME', branch.BRANCH_NAME)
  setFieldValue('BRANCH_NO', branch.BRANCH_NO)
  searchParams.branch_no = branch.BRANCH_NO

  // Set connection data
  connectionData.user = branch.USER_NAME || ''
  connectionData.password = branch.PASSWORD || ''
  connectionData.connectionString = `${import.meta.env.VITE_API_APP_IP_CONN_STR}${branch.CONN_STRING || ''}`
}

const loadRealPayments = async () => {
  if (!selectedBranch.value) {
    showErrorToast('الرجاء اختيار المنطقة أولاً')
    return
  }

  isSearching.value = true
  errorMessage.value = ''

  try {
    const params: PaymentSearchParams = {
      ...searchParams,
      connString: connectionData,
    }

    const response = await MasterDailyPaymentService.processDailyPayments(
      selectedBranch.value.BRANCH_NO,
    )
    const data = response.data

    if (data.success) {
      paymentGroup.value = {
        branchNo: selectedBranch.value.BRANCH_NO,
        mainGroupNo: data.masterGroups,
        paymentCount: data.totalPayments,
        totalAmount: data.totalAmount,
        paymentDate: new Date().toISOString().split('T')[0],
      }
    }

    console.log('Response:', response.data)
    if (data.success) {
      showSuccessToast(`تم تحميل ${data.totalPayments} دفعة محصلة من النظام`)
    } else {
      showErrorToast('لا توجد المبالغ المدفوعة محصلة للفترة المحددة')
    }
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'فشل في تحميل البيانات'
    showErrorToast(errorMessage.value)
    console.log('brnach:', selectedBranch.value.BRANCH_NO)
    console.log('Error loading real payments:', error)
  } finally {
    isSearching.value = false
  }
}

const loadTodaysPayments = async () => {
  if (!selectedBranch.value) {
    showErrorToast('الرجاء اختيار المنطقة أولاً')
    return
  }

  isSearching.value = true

  try {
    const response = await MasterDailyPaymentService.getTodaysPayments(
      selectedBranch.value.BRANCH_NO,
    )

    // customerPayments.value = response.data

    console.log('Response:', response)
    if (customerPayments.value.length === 0) {
      showInfoToast('لا توجد مبالغ مدفوعة لليوم')
    } else {
      showSuccessToast(`تم تحميل ${customerPayments.value.length} دفعة لليوم`)
    }
  } catch (error: any) {
    showErrorToast(error.response?.data?.message || 'فشل في تحميل المبالغ المدفوعة اليوم')
  } finally {
    isSearching.value = false
  }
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
        customerPayments.value = parsedPayments
        showSuccessToast(`تم تحميل ${parsedPayments.length} دفعة من الملف`)
        errorMessage.value = ''
      } else {
        throw new Error('Invalid file format')
      }
    } catch (err) {
      errorMessage.value = 'فشل في تحليل الملف. يرجى التأكد من صحة تنسيق JSON.'
      showErrorToast(errorMessage.value)
    }
  }
  reader.readAsText(file)
}

const processPayments = async () => {
  if (!selectedBranch.value || customerPayments.value.length === 0) {
    showErrorToast('الرجاء اختيار المنطقة وتحميل الالمبالغ المدفوعة')
    return
  }

  isProcessing.value = true
  errorMessage.value = ''

  try {
    const response = await MasterDailyPaymentService.processDailyPayments(
      selectedBranch.value.BRANCH_NO,
      null,
      connectionData,
    )

    processedResult.value = response.data
    showSuccessToast(
      `تم معالجة ${response.data.totalPayments} دفعة في ${response.data.masterGroups} مجموعة رئيسية`,
    )
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'فشل في معالجة الالمبالغ المدفوعة'
    showErrorToast(errorMessage.value)
  } finally {
    isProcessing.value = false
  }
}

const resetForm = () => {
  customerPayments.value = []
  processedResult.value = null
  errorMessage.value = ''
  searchParams.contract_no = undefined
  searchParams.cashier_no = undefined
}

const downloadResults = () => {
  if (!processedResult.value) return

  const dataStr = JSON.stringify(processedResult.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(dataBlob)
  link.download = `payment-results-${new Date().toISOString().split('T')[0]}.json`
  link.click()
}

const exportAllData = () => {
  if (customerPayments.value.length === 0) {
    showErrorToast('لا توجد بيانات للتصدير')
    return
  }

  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      branch: selectedBranch.value?.BRANCH_NAME,
      totalPayments: customerPayments.value.length,
      totalAmount: totalAmount.value,
    },
    payments: customerPayments.value,
    processedResult: processedResult.value,
  }

  const dataStr = JSON.stringify(exportData, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(dataBlob)
  link.download = `all-payment-data-${new Date().toISOString().split('T')[0]}.json`
  link.click()

  showSuccessToast('تم تصدير جميع البيانات بنجاح')
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50/30">
    <!-- Header -->
    <div class="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div
            class="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg"
          >
            <FileText class="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 class="text-3xl font-bold text-gray-900">معالجة المدفوعات اليومية</h1>
            <p class="text-gray-600 mt-2 text-lg">متكامل لتحميل ومعالجة المدفوعات</p>
          </div>
        </div>
        <!-- <div class="flex items-center space-x-3">
          <Button
            @click="exportAllData"
            variant="outline"
            class="flex items-center space-x-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            :disabled="customerPayments.length === 0"
          >
            <Download class="w-4 h-4" />
            <span>تصدير الكل</span>
          </Button>
        </div> -->
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <!-- Left Column -->
      <div class="xl:col-span-2 space-y-8">
        <!-- Branch Selection Card -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div class="flex items-center justify-between mb-8">
            <div class="flex items-center space-x-3">
              <div
                class="w-12 h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg"
              >
                <Building class="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900">اختيار المنطقة</h2>
                <p class="text-gray-500 text-sm mt-1">اختر المنطقة المراد معالجة مبالغها المحصلة</p>
              </div>
            </div>
            <div
              v-if="selectedBranch"
              class="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full"
            >
              {{ selectedBranch.BRANCH_NAME }}
            </div>
          </div>

          <div class="space-y-6">
            <FormField name="branches">
              <FormItem class="flex flex-col">
                <label class="block text-sm font-semibold text-gray-700 mb-3">المنطقة</label>
                <Combobox by="label" class="w-full">
                  <FormControl class="w-full p-0">
                    <ComboboxAnchor as-child class="w-full">
                      <ComboboxTrigger as-child class="w-full">
                        <Button
                          variant="outline"
                          class="justify-between w-full h-12 text-base border-2 border-gray-200 hover:border-indigo-300 transition-colors"
                        >
                          {{
                            values.BRANCH_NAME
                              ? branchesArray.find(
                                  (branch: Branch) => branch.BRANCH_NAME === values.BRANCH_NAME,
                                )?.BRANCH_NAME
                              : 'اختر المنطقة...'
                          }}
                          <ChevronsUpDown class="ml-2 h-5 w-5 shrink-0 opacity-50" />
                        </Button>
                      </ComboboxTrigger>
                    </ComboboxAnchor>
                  </FormControl>
                  <ComboboxList class="w-full border-2 border-indigo-200 shadow-xl">
                    <div class="relative w-full items-center">
                      <ComboboxInput class="h-12 text-base" placeholder="ابحث عن المنطقة..." />
                    </div>
                    <ComboboxEmpty class="py-4 text-gray-500 text-center">
                      لايوجد مناطق
                    </ComboboxEmpty>
                    <ComboboxGroup class="w-full max-h-60 overflow-auto">
                      <ComboboxItem
                        class="w-full px-4 py-3 text-base hover:bg-indigo-50 cursor-pointer transition-colors"
                        v-for="branch in branchesArray"
                        :key="branch.BRANCH_NO"
                        :value="branch.BRANCH_NAME"
                        @select="handleBranchSelect(branch)"
                      >
                        <div class="flex items-center justify-between">
                          <span>{{ branch.BRANCH_NAME }}</span>
                          <span class="text-gray-400 text-sm">{{ branch.BRANCH_NO }}</span>
                        </div>
                        <ComboboxItemIndicator>
                          <Check :class="cn('ml-auto h-5 w-5 text-indigo-600')" />
                        </ComboboxItemIndicator>
                      </ComboboxItem>
                    </ComboboxGroup>
                  </ComboboxList>
                </Combobox>
                <FormMessage class="text-red-500 text-sm mt-2 font-medium" />
              </FormItem>
            </FormField>

            <!-- <div
              v-if="selectedBranch"
              class="p-5 bg-gradient-to-r from-indigo-50 to-indigo-50 rounded-xl border-2 border-indigo-100"
            >
              <h3 class="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <MapPin class="w-4 h-4 ml-2 text-indigo-600" />
                تفاصيل الاتصال
              </h3>
              <div class="text-sm text-gray-600 space-y-2">
                <div class="flex justify-between items-center py-2 border-b border-indigo-100">
                  <span class="font-medium">المستخدم:</span>
                  <span class="text-gray-800">{{ connectionData.user }}</span>
                </div>
                <div class="flex justify-between items-center py-2">
                  <span class="font-medium">سلسلة الاتصال:</span>
                  <span class="text-gray-800 text-xs font-mono bg-indigo-100 px-2 py-1 rounded">{{
                    connectionData.connectionString
                  }}</span>
                </div>
              </div>
            </div> -->
          </div>
        </div>

        <!-- Search and Data Loading Card -->
        <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div class="flex items-center justify-between mb-8">
            <div class="flex items-center space-x-3">
              <div
                class="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
              >
                <Search class="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900">تحميل البيانات</h2>
                <p class="text-gray-500 text-sm mt-1">تحميل ومعالجة بيانات المبالغ المحصلة</p>
              </div>
            </div>
          </div>

          <div class="space-y-6">
            <!-- Search Criteria -->
            <!-- <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2">من تاريخ</label>
                  <input
                    v-model="searchParams.start_date"
                    type="date"
                    class="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    :disabled="!selectedBranch"
                  />
                </div>
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2"
                    >رقم العقد (اختياري)</label
                  >
                  <input
                    v-model.number="searchParams.contract_no"
                    type="number"
                    placeholder="أدخل رقم العقد"
                    class="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    :disabled="!selectedBranch"
                  />
                </div>
              </div>
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2">إلى تاريخ</label>
                  <input
                    v-model="searchParams.end_date"
                    type="date"
                    class="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    :disabled="!selectedBranch"
                  />
                </div>
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2"
                    >رقم الكاشير (اختياري)</label
                  >
                  <input
                    v-model.number="searchParams.cashier_no"
                    type="number"
                    placeholder="أدخل رقم الكاشير"
                    class="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    :disabled="!selectedBranch"
                  />
                </div>
              </div>
            </div> -->

            <!-- Action Buttons -->
            <div class="grid grid-cols-1 lg:grid-cols-1 gap-4">
              <!-- <Button
                @click="loadTodaysPayments"
                variant="outline"
                class="flex items-center justify-center h-12 text-base border-2 border-orange-200 text-orange-700 hover:bg-orange-50 transition-colors"
                :disabled="!selectedBranch || isSearching"
              >
                <Calendar class="w-5 h-5 ml-2" />
                المبالغ المدفوعة اليوم
              </Button> -->

              <Button
                @click="loadRealPayments"
                class="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-lg transition-all"
                :disabled="!selectedBranch || isSearching"
              >
                <Search class="w-5 h-5 ml-2" />
                <span v-if="!isSearching"> معالجة المبالغ المدفوعة</span>
                <span v-else class="flex items-center">
                  <Loader2 class="w-5 h-5 ml-2 animate-spin" />
                  جاري المعالجة...
                </span>
              </Button>

              <!-- <div class="flex-1">
                <input
                  type="file"
                  id="paymentFile"
                  accept=".json"
                  @change="uploadPaymentsFile"
                  class="hidden"
                  :disabled="isSearching"
                />
                <label
                  for="paymentFile"
                  class="w-full h-12 flex items-center justify-center cursor-pointer border-2 border-green-200 text-green-700 hover:bg-green-50 rounded-xl transition-colors text-base font-medium"
                >
                  <Upload class="w-5 h-5 ml-2" />
                  رفع ملف JSON
                </label>
              </div> -->
            </div>

            <!-- Payment Summary -->
            <div
              v-if="customerPayments.length > 0"
              class="bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl p-6 border-2 border-indigo-100"
            >
              <h3 class="text-lg font-bold text-gray-800 mb-4 text-center">
                ملخص الالمبالغ المدفوعة
              </h3>
              <div class="grid grid-cols-3 gap-4">
                <div class="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                  <div class="text-2xl font-bold text-indigo-600">{{ paymentCount }}</div>
                  <div class="text-sm text-gray-600 mt-1">إجمالي الالمبالغ المدفوعة</div>
                </div>
                <div class="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                  <div class="text-2xl font-bold text-green-600">
                    ${{ totalAmount.toLocaleString() }}
                  </div>
                  <div class="text-sm text-gray-600 mt-1">المبلغ الإجمالي</div>
                </div>
                <div class="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                  <div class="text-2xl font-bold text-purple-600">{{ estimatedGroups }}</div>
                  <div class="text-sm text-gray-600 mt-1">المجموعات المتوقعة</div>
                </div>
              </div>
            </div>

            <!-- Process Button -->
            <!-- <Button
              @click="processPayments"
              class="w-full h-14 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 shadow-xl transition-all"
              :disabled="!selectedBranch || customerPayments.length === 0 || isProcessing"
            >
              <span v-if="!isProcessing" class="flex items-center justify-center">
                <FileText class="w-5 h-5 ml-2" />
                معالجة الالمبالغ المدفوعة ({{ estimatedGroups }} مجموعة)
              </span>
              <span v-else class="flex items-center justify-center">
                <Loader2 class="w-5 h-5 ml-2 animate-spin" />
                جاري المعالجة...
              </span>
            </Button>

            <Button
              @click="resetForm"
              variant="outline"
              class="w-full h-12 text-base border-2 border-red-200 text-red-700 hover:bg-red-50 transition-colors"
              :disabled="isProcessing"
            >
              <RefreshCw class="w-5 h-5 ml-2" />
              مسح الكل
            </Button> -->
          </div>
        </div>
      </div>

      <!-- Right Column - Results -->
      <div class="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div class="flex items-center justify-between mb-8">
          <div class="flex items-center space-x-3">
            <div
              class="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg"
            >
              <FileText class="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-900">نتائج المعالجة</h2>
              <p class="text-gray-500 text-sm mt-1" v-if="processedResult">
                ملخص نتائج عملية المعالجة
              </p>
            </div>
          </div>
          <div
            v-if="processedResult"
            class="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg"
          >
            مكتمل
          </div>
        </div>

        <!-- Results Content -->
        <div v-if="paymentGroup" class="space-y-6">
          <!-- Summary -->
          <div class="grid grid-cols-1 gap-4">
            <div
              class="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-6 text-center text-white shadow-lg"
            >
              <div class="text-3xl font-bold">{{ paymentGroup.mainGroupNo }}</div>
              <div class="text-indigo-100 mt-1">المجموعات الرئيسية</div>
            </div>
            <div
              class="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-center text-white shadow-lg"
            >
              <div class="text-3xl font-bold">
                {{
                  Number(paymentGroup.totalAmount).toLocaleString('en-YE', {
                    style: 'currency',
                    currency: 'YER',
                  })
                }}
              </div>
              <div class="text-green-100 mt-1">إجمالي المبالغ المدفوعة</div>
            </div>
          </div>

          <!-- Groups Details -->
          <div>
            <!-- <h3 class="text-lg font-bold text-gray-800 mb-4">تفاصيل المجموعات</h3> -->
            <!-- <div class="space-y-4 max-h-96 overflow-y-auto pr-2"> -->
            <!-- <div
                v-for="group in processedResult.groups"
                :key="group.mainGroupNo"
                class="bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl p-4 border-2 border-indigo-100 hover:border-indigo-200 transition-colors"
              >
                <div class="flex justify-between items-start mb-3">
                  <h4 class="font-bold text-gray-800 text-lg">المجموعة {{ group.mainGroupNo }}</h4>
                  <span
                    class="bg-indigo-100 text-indigo-800 text-sm font-semibold px-3 py-1 rounded-full"
                  >
                    {{ group.paymentCount }} دفعة
                  </span>
                </div>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between items-center py-1">
                    <span class="text-gray-600">المبلغ الإجمالي:</span>
                    <span class="font-bold text-green-600"
                      >${{ group.totalAmount.toLocaleString() }}</span
                    >
                  </div>
                  <div class="flex justify-between items-center py-1">
                    <span class="text-gray-600">الفرع:</span>
                    <span class="font-semibold">{{ group.branchNo }}</span>
                  </div>
                  <div class="flex justify-between items-center py-1">
                    <span class="text-gray-600">التاريخ:</span>
                    <span class="font-semibold">{{ group.paymentDate }}</span>
                  </div>
                </div>
              </div> -->
            <!-- </div> -->
          </div>

          <!-- Action Buttons -->
          <!-- <div class="flex gap-3 pt-6">
            <Button
              @click="downloadResults"
              variant="outline"
              class="flex-1 h-12 text-base border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            >
              <Download class="w-5 h-5 ml-2" />
              تحميل النتائج
            </Button>
            <Button
              @click="resetForm"
              class="flex-1 h-12 text-base bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-lg"
            >
              معالجة جديدة
            </Button>
          </div> -->
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-16">
          <div
            class="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            <FileText class="w-10 h-10 text-gray-400" />
          </div>
          <h3 class="text-xl font-semibold text-gray-600 mb-3">لا توجد نتائج</h3>
          <p class="text-gray-500 text-lg">سيتم عرض نتائج المعالجة هنا بعد اكتمال العملية</p>
        </div>
      </div>
    </div>
  </div>
</template>
