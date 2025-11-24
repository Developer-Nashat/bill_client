<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { useToast } from '@/composables/useToast'
import branchService from '@/services/branchService'
import type { Branch } from '@/types/types'
import { Check, ChevronsUpDown, Loader2, Search } from 'lucide-vue-next'

import { cn } from '@/lib/utils'

import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { custom, string, z } from 'zod'
import type { MasterDailyPayments, DailyPayments } from '@/types/types'
import masterDailyPaymentService from '@/services/MasterDailyPaymentService'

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

// Types for export request
interface ExportMasterDailyPaymentsRequest {
  sourceBranchNo: number
  targetBranchNo: number
  paymentDate?: string
  connectionInfo: {
    user: string
    password: string
    connectionString: string
  }
}

interface ExportResponse {
  success: boolean
  insertedMaster?: number
  insertedDetails?: number
  totalAmount?: number
  err?: string
}

// Connection data
const connectionData = reactive({
  user: '',
  password: '',
  connectionString: '',
})

const isLoading = ref(false)
const isExporting = ref(false)
const errorMessage = ref('')
const sourceBranch = ref<Branch | null>(null)
const targetBranch = ref<Branch | null>(null)
const selectedBranch = ref<Branch | null>(null)
const exportResult = ref<ExportResponse | null>(null)

const formSchema = toTypedSchema(
  z.object({
    SOURCE_BRANCH_NAME: z.string().refine((val) => !!val, {
      message: 'الرجاء اختيار الفرع المصدر',
    }),
    SOURCE_BRANCH_NO: z.number().refine((val) => !!val, {
      message: 'الرجاء اختيار الفرع المصدر',
    }),
    TARGET_BRANCH_NAME: z.string().refine((val) => !!val, {
      message: 'الرجاء اختيار الفرع الهدف',
    }),
    TARGET_BRANCH_NO: z.number().refine((val) => !!val, {
      message: 'الرجاء اختيار الفرع الهدف',
    }),
    PAYMENT_DATE: z.string().optional(),
  }),
)

const { setFieldValue, values, resetForm } = useForm({
  validationSchema: formSchema,
  initialValues: {
    SOURCE_BRANCH_NAME: '',
    SOURCE_BRANCH_NO: 0,
    TARGET_BRANCH_NAME: '',
    TARGET_BRANCH_NO: 0,
    PAYMENT_DATE: '',
  },
})

const sourceConnectionData = reactive({
  user: '',
  password: '',
  connectionString: '',
})

const targetConnectionData = reactive({
  user: '',
  password: '',
  connectionString: '',
})

const setSourceConnection = (branch: Branch) => {
  sourceConnectionData.user = branch.USER_NAME ?? ''
  sourceConnectionData.password = branch.PASSWORD ?? ''
  sourceConnectionData.connectionString = `${import.meta.env.VITE_API_APP_IP_CONN_STR}${branch.CONN_STRING}`
}

const setTargetConnection = (branch: Branch) => {
  targetConnectionData.user = branch.USER_NAME ?? ''
  targetConnectionData.password = branch.PASSWORD ?? ''
  targetConnectionData.connectionString = `${import.meta.env.VITE_API_APP_IP_CONN_STR}${branch.CONN_STRING}`
}

const { showSuccessToast, showErrorToast, showInfoToast } = useToast()
const branches = ref<Branch[]>([])

onMounted(async () => {
  try {
    const response = await branchService.getBranchesByUser()
    branches.value = response.data
  } catch (err) {
    const error = err as { response: { data: { message: string } } }
    errorMessage.value = error.response?.data?.message || 'Failed to load branches'
    console.log(error)
    showErrorToast(errorMessage.value)
  }
})

const branchesArray = computed(() => {
  if (Array.isArray(branches.value)) {
    return branches.value
  } else if (branches.value && typeof branches.value === 'object') {
    return [branches.value]
  } else {
    return []
  }
})

// Filter out selected source branch from target options and vice versa
const availableTargetBranches = computed(() => {
  return branchesArray.value.filter((branch) => branch.BRANCH_NO !== values.SOURCE_BRANCH_NO)
})

const availableSourceBranches = computed(() => {
  return branchesArray.value.filter((branch) => branch.BRANCH_NO !== values.TARGET_BRANCH_NO)
})

// Export payments from source server to target server
const exportPayments = async () => {
  try {
    isExporting.value = true
    exportResult.value = null

    if (!values.SOURCE_BRANCH_NO || !values.TARGET_BRANCH_NO) {
      showErrorToast('الرجاء اختيار الفرع المصدر والفرع الهدف')
      return
    }

    if (values.SOURCE_BRANCH_NO === values.TARGET_BRANCH_NO) {
      showErrorToast('لا يمكن تصدير البيانات لنفس الفرع')
      return
    }

    const exportRequest: ExportMasterDailyPaymentsRequest = {
      sourceBranchNo: values.SOURCE_BRANCH_NO,
      targetBranchNo: values.TARGET_BRANCH_NO,
      paymentDate: values.PAYMENT_DATE || undefined,
      connectionInfo: {
        user: sourceConnectionData.user,
        password: sourceConnectionData.password,
        connectionString: sourceConnectionData.connectionString,
      },
    }

    // Set connection data
    connectionData.user = selectedBranch.value?.USER_NAME || ''
    connectionData.password = selectedBranch.value?.PASSWORD || ''
    connectionData.connectionString = `${import.meta.env.VITE_API_APP_IP_CONN_STR}${selectedBranch.value?.CONN_STRING || ''}`

    const response = await masterDailyPaymentService.exportMasterDailyPayment(
      selectedBranch.value?.BRANCH_NO ?? 0,
      connectionData,
    )
    console.log('Response:', response)
    // exportResult.value = response

    if (response.data.success) {
      showSuccessToast(
        `تم التصدير بنجاح: ${response.data.insertedMaster} سجل رئيسي، ${response.data.insertedDetails} سجل تفصيلي، المبلغ الإجمالي: ${response.data.totalAmount?.toLocaleString()} ر.س`,
      )
    } else {
      showErrorToast(`فشل في التصدير: ${response.data.err}`)
    }
  } catch (error) {
    console.log('Export error:', error)
    showErrorToast('فشل في عملية التصدير')
  } finally {
    isExporting.value = false
  }
}

// Reset form and results
const resetExport = () => {
  resetForm()
  exportResult.value = null
  sourceConnectionData.user = ''
  sourceConnectionData.password = ''
  sourceConnectionData.connectionString = ''
  targetConnectionData.user = ''
  targetConnectionData.password = ''
  targetConnectionData.connectionString = ''
}

// Format date for display
const formatDisplayDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-EG')
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white rounded-xl shadow-sm p-4 mb-6 border border-gray-200">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">تصدير المدفوعات بين الخوادم</h1>
          <p class="text-gray-600 mt-1">تصدير المدفوعات اليومية من فرع إلى فرع</p>
        </div>
        <div class="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-6 w-6 text-indigo-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
            />
          </svg>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Source Branch Selection -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div class="flex items-center mb-6">
          <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              />
            </svg>
          </div>
          <h2 class="text-xl px-2 font-semibold text-gray-800">الفرع المصدر</h2>
        </div>

        <div class="space-y-4">
          <FormField name="SOURCE_BRANCH_NAME">
            <FormItem class="flex flex-col">
              <label class="block text-sm font-medium text-gray-700 mb-2">الفرع المصدر</label>
              <Combobox by="label" class="w-full">
                <FormControl class="w-full p-0">
                  <ComboboxAnchor as-child class="w-full">
                    <ComboboxTrigger as-child class="w-full">
                      <Button variant="outline" class="justify-between w-full">
                        {{
                          values.SOURCE_BRANCH_NAME
                            ? availableSourceBranches.find(
                                (branch: Branch) =>
                                  branch.BRANCH_NAME === values.SOURCE_BRANCH_NAME,
                              )?.BRANCH_NAME
                            : 'اختر الفرع المصدر...'
                        }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </ComboboxTrigger>
                  </ComboboxAnchor>
                </FormControl>
                <ComboboxList class="w-full">
                  <div class="relative w-full items-center">
                    <ComboboxInput class="h-10" placeholder="اختر الفرع المصدر..." />
                  </div>
                  <ComboboxEmpty>لايوجد فروع متاحة</ComboboxEmpty>
                  <ComboboxGroup class="w-full">
                    <ComboboxItem
                      class="w-full"
                      v-for="branch in branchesArray"
                      :key="branch.BRANCH_NO"
                      :value="branch.BRANCH_NAME"
                      @select="
                        () => {
                          selectedBranch = branch
                          setFieldValue('SOURCE_BRANCH_NAME', branch.BRANCH_NAME)
                          setFieldValue('SOURCE_BRANCH_NO', branch.BRANCH_NO)
                          setSourceConnection(branch)
                        }
                      "
                    >
                      {{ branch.BRANCH_NAME }}
                      <ComboboxItemIndicator>
                        <Check :class="cn('ml-auto h-4 w-4')" />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  </ComboboxGroup>
                </ComboboxList>
              </Combobox>
              <FormMessage class="text-red-500 text-xs mt-1" />
            </FormItem>
          </FormField>

          <!-- <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700">تاريخ المدفوعات (اختياري)</label>
            <input
              v-model="values.PAYMENT_DATE"
              type="date"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <p class="text-xs text-gray-500">اتركه فارغاً لتصدير جميع المدفوعات</p>
          </div> -->
        </div>

        <div
          v-if="values.SOURCE_BRANCH_NAME"
          class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
        >
          <h3 class="text-sm font-medium text-blue-700 mb-2">تفاصيل اتصال المصدر</h3>
          <div class="text-sm text-blue-600 space-y-1">
            <div>المستخدم: {{ sourceConnectionData.user }}</div>
            <div class="truncate">سلسلة الاتصال: {{ sourceConnectionData.connectionString }}</div>
          </div>
        </div>
      </div>

      <!-- Target Branch Selection -->
      <!-- <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div class="flex items-center mb-6">
          <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </div>
          <h2 class="text-xl px-2 font-semibold text-gray-800">الفرع الهدف</h2>
        </div>

        <FormField name="TARGET_BRANCH_NAME">
          <FormItem class="flex flex-col">
            <label class="block text-sm font-medium text-gray-700 mb-2">الفرع الهدف</label>
            <Combobox by="label" class="w-full">
              <FormControl class="w-full p-0">
                <ComboboxAnchor as-child class="w-full">
                  <ComboboxTrigger as-child class="w-full">
                    <Button variant="outline" class="justify-between w-full">
                      {{
                        values.TARGET_BRANCH_NAME
                          ? availableTargetBranches.find(
                              (branch: Branch) => branch.BRANCH_NAME === values.TARGET_BRANCH_NAME,
                            )?.BRANCH_NAME
                          : 'اختر الفرع الهدف...'
                      }}
                      <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </ComboboxTrigger>
                </ComboboxAnchor>
              </FormControl>
              <ComboboxList class="w-full">
                <div class="relative w-full items-center">
                  <ComboboxInput class="h-10" placeholder="اختر الفرع الهدف..." />
                </div>
                <ComboboxEmpty>لايوجد فروع متاحة</ComboboxEmpty>
                <ComboboxGroup class="w-full">
                  <ComboboxItem
                    class="w-full"
                    v-for="branch in availableTargetBranches"
                    :key="branch.BRANCH_NO"
                    :value="branch.BRANCH_NAME"
                    @select="
                      () => {
                        setFieldValue('TARGET_BRANCH_NAME', branch.BRANCH_NAME)
                        setFieldValue('TARGET_BRANCH_NO', branch.BRANCH_NO)
                        setTargetConnection(branch)
                      }
                    "
                  >
                    {{ branch.BRANCH_NAME }}
                    <ComboboxItemIndicator>
                      <Check :class="cn('ml-auto h-4 w-4')" />
                    </ComboboxItemIndicator>
                  </ComboboxItem>
                </ComboboxGroup>
              </ComboboxList>
            </Combobox>
            <FormMessage class="text-red-500 text-xs mt-1" />
          </FormItem>
        </FormField>

        <div
          v-if="values.TARGET_BRANCH_NAME"
          class="mt-6 p-4 bg-green-50 rounded-lg border border-green-200"
        >
          <h3 class="text-sm font-medium text-green-700 mb-2">تفاصيل اتصال الهدف</h3>
          <div class="text-sm text-green-600 space-y-1">
            <div>المستخدم: {{ targetConnectionData.user }}</div>
            <div class="truncate">سلسلة الاتصال: {{ targetConnectionData.connectionString }}</div>
          </div>
        </div>
      </div> -->

      <!-- Export Controls and Results -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200 lg:col-span-2">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center">
            <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-purple-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h2 class="text-xl font-semibold text-gray-800">تحكم في التصدير</h2>
          </div>
          <Button @click="resetExport" variant="outline" class="text-gray-600 border-gray-300">
            إعادة تعيين
          </Button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Export Button -->
          <div class="space-y-4">
            <Button
              @click="exportPayments"
              class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-base shadow-sm"
              :disabled="isExporting || !values.SOURCE_BRANCH_NO || !values.TARGET_BRANCH_NO"
            >
              <span v-if="!isExporting" class="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                بدء التصدير
              </span>
              <span v-else class="flex items-center justify-center">
                <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                جاري التصدير...
              </span>
            </Button>

            <div class="text-sm text-gray-500 space-y-1">
              <p>• سيتم تصدير المدفوعات من الفرع المصدر إلى الفرع الهدف</p>
              <p>• العملية تتم مباشرة بين الخوادم</p>
              <p>• يمكن تحديد تاريخ محدد أو تركها لجميع المدفوعات</p>
            </div>
          </div>

          <!-- Results -->
          <div class="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 class="text-sm font-medium text-gray-700 mb-3">نتيجة التصدير</h3>
            <div v-if="exportResult" class="space-y-2">
              <div v-if="exportResult.success" class="text-green-600 text-sm">
                <div class="flex justify-between">
                  <span>السجلات الرئيسية:</span>
                  <span class="font-medium">{{ exportResult.insertedMaster }}</span>
                </div>
                <div class="flex justify-between">
                  <span>السجلات التفصيلية:</span>
                  <span class="font-medium">{{ exportResult.insertedDetails }}</span>
                </div>
                <div class="flex justify-between">
                  <span>المبلغ الإجمالي:</span>
                  <span class="font-medium"
                    >{{ exportResult.totalAmount?.toLocaleString() }} ر.س</span
                  >
                </div>
              </div>
              <div v-else class="text-red-600 text-sm">
                <div class="font-medium">فشل في التصدير:</div>
                <div>{{ exportResult.err }}</div>
              </div>
            </div>
            <div v-else class="text-gray-500 text-sm text-center py-4">
              لم يتم تنفيذ أي عملية تصدير بعد
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
:root {
  --radix-popover-trigger-width: 100%;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.command-item[data-selected='true'] {
  background-color: #f8fafc;
}

.command-item[data-selected='true'] svg {
  color: #3b82f6;
}
</style>
