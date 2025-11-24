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
import type { Bill } from '@/types/Bill'
import billService from '@/services/billService'
import { columns } from '@/components/tableColumns/billColumns'
import DataTable from '@/components/customTable/table.vue'
import ExcelImport from '@/components/ExcelImport.vue'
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
import Label from '@/components/ui/label/Label.vue'

const processedBills = ref<Bill[]>([])
const isLoading = ref(false)
const isExporting = ref(false)
const errorMessage = ref('')
const branch = ref<Branch | null>(null)

const handleImportedBills = (importedBills: Bill[]) => {
  // Merge imported bills with existing processed bills or replace them
  processedBills.value = [...processedBills.value, ...importedBills]
  showSuccessToast(`تمت إضافة ${importedBills.length} فاتورة من الملف`)
}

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

const connectionData = reactive({
  user: '',
  password: '',
  connectionString: '',
})

const connectionString = (branch: Branch) => {
  connectionData.user = branch.USER_NAME ?? ''
  connectionData.password = branch.PASSWORD ?? ''
  connectionData.connectionString = `${import.meta.env.VITE_API_APP_IP_CONN_STR}${branch.CONN_STRING}`
}

const { showSuccessToast, showErrorToast, showInfoToast } = useToast()
const branches = ref<Branch[]>([])

onMounted(async () => {
  try {
    // isLoading.value = true
    // isExporting.value = true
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
  // Object.values() returns an array of the object's own enumerable property values.
  if (Array.isArray(branches.value)) {
    return branches.value
  } else if (branches.value && typeof branches.value === 'object') {
    // Assuming 'branches' is a single object like { BRANCH_NO: 27, BRANCH_NAME: 'منطقة لحج' }
    return [branches.value]
  } else {
    return [] // Return an empty array if branches is null, undefined, or not an object/array
  }
})

// 2. Process data by adding branch number
const processBills = async () => {
  isLoading.value = true
  // isExporting.value = true

  try {
    if (!values.BRANCH_NO) {
      showErrorToast('قم بإختيار المنطقة.')
      isLoading.value = false
      // isExporting.value = false
      return
    }
    branch.value = branchesArray.value.find((b) => b.BRANCH_NAME === values.BRANCH_NAME) ?? null

    processedBills.value = await billService.getBillsByBranch(branch.value?.BRANCH_NO ?? 0, {
      user: connectionData.user,
      password: connectionData.password,
      connectionString: connectionData.connectionString,
    })

    if (processedBills.value.length === 0) {
      showInfoToast('لا يوجد فواتير لهذا المنطقة')
      return
    }

    showSuccessToast(`تم جلب ${processedBills.value.length}  من نظام الفواتيرفاتورة`)
  } catch (error) {
    if (error instanceof Error) {
      showErrorToast('حدث خطأ عند محاولة استيراد البيانات ' + error.message)
    }
  } finally {
    isLoading.value = false
    // isExporting.value = false
  }
}

// 3. Import processed bills to main database
const importBills = async () => {
  try {
    // isLoading.value = true
    isExporting.value = true
    const branch = branchesArray.value.find((branch) => branch.BRANCH_NAME === values.BRANCH_NAME)

    const response = await billService.exportBillsByBranch(
      processedBills.value,
      branch?.BRANCH_NO ?? 0,
    )

    if (response.success) {
      showSuccessToast(`تم تصدير ${response.inserted} فاتورة من نظام الفواتير الي نظام التحصيل.`)
      processedBills.value = []
    } else {
      showErrorToast('لم يتم تصدير البيانات.')
    }
  } catch (error) {
    console.log('Error :', error)
    showErrorToast('فشل في تصدير البيانات')
  } finally {
    isLoading.value = false
    isExporting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white rounded-xl shadow-sm p-4 mb-6 border border-gray-200">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">إستيراد الفواتير</h1>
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
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Branch Selection Card -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div class="flex items-center mb-6">
          <div class="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h2 class="text-xl px-2 font-semibold text-gray-800">إختيار المنطقة</h2>
        </div>

        <form @submit.prevent="processBills" class="space-y-6">
          <FormField name="branches">
            <FormItem class="flex flex-col">
              <Label class="block text-sm font-medium text-gray-700 mb-2">المنطقة</Label>

              <Combobox by="label" class="w-full">
                <FormControl class="w-full p-0">
                  <ComboboxAnchor as-child class="w-full">
                    <ComboboxTrigger as-child class="w-full">
                      <Button variant="outline" class="justify-between w-full">
                        {{
                          values.BRANCH_NAME
                            ? branchesArray.find(
                                (branch: Branch) => branch.BRANCH_NAME === values.BRANCH_NAME,
                              )?.BRANCH_NAME
                            : 'اختر المنطقة...'
                        }}

                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </ComboboxTrigger>
                  </ComboboxAnchor>
                </FormControl>
                <ComboboxList class="w-full">
                  <div class="relative w-full items-center">
                    <ComboboxInput class="h-10" placeholder="اختر المنطقة..." />
                  </div>

                  <ComboboxEmpty> لايوجد مناطق </ComboboxEmpty>

                  <ComboboxGroup class="w-full">
                    <ComboboxItem
                      class="w-full"
                      v-for="brnach in branchesArray"
                      :key="brnach.BRANCH_NO"
                      :value="brnach.BRANCH_NAME"
                      @select="
                        () => {
                          setFieldValue('BRANCH_NAME', brnach.BRANCH_NAME)
                          setFieldValue('BRANCH_NO', brnach.BRANCH_NO)
                          connectionString(brnach)
                        }
                      "
                    >
                      {{ brnach.BRANCH_NAME }}

                      <ComboboxItemIndicator>
                        <Check :class="cn('ml-auto h-4 w-4')" />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  </ComboboxGroup>
                </ComboboxList>
              </Combobox>
              <!-- <Button
                variant="outline"
                role="combobox"
                :class="
                  cn(
                    'w-full justify-between h-12 px-4 border-gray-300',
                    !values.BRANCH_NAME && 'text-muted-foreground',
                  )
                "
              >
                {{
                  values.BRANCH_NAME
                    ? branchesArray.find(
                        (branch: Branch) => branch.BRANCH_NAME === values.BRANCH_NAME,
                      )?.BRANCH_NAME
                    : 'اختر المنطقة...'
                }}
                <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button> -->
              <!-- </PopoverTrigger>
                <PopoverContent
                  class="w-full p-0"
                  style="width: var(--radix-popover-trigger-width)"
                >
                  <Command>
                    <CommandInput placeholder="البحث عن المنطقة..." class="h-9" />
                    <CommandEmpty>لم يتم العثور على منطقة</CommandEmpty>
                    <CommandList>
                      <CommandGroup>
                        <CommandItem
                          v-for="brnach in branchesArray"
                          :key="brnach.BRANCH_NO"
                          :value="brnach.BRANCH_NAME"
                          @select="
                            () => {
                              setFieldValue('BRANCH_NAME', brnach.BRANCH_NAME)
                              setFieldValue('BRANCH_NO', brnach.BRANCH_NO)
                              connectionString(brnach)
                            }
                          "
                          class="flex items-center py-3 px-4"
                        >
                          <div class="flex-1">{{ brnach.BRANCH_NAME }}</div>
                          <ComboboxItemIndicator>
                            <Check
                              :class="
                                cn(
                                  'ml-auto h-4 w-4',
                                  brnach.BRANCH_NO === values.BRANCH_NO
                                    ? 'opacity-100'
                                    : 'opacity-0',
                                )
                              "
                            />
                          </ComboboxItemIndicator>
                        </CommandItem>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover> -->
              <FormMessage class="text-red-500 text-xs mt-1" />
            </FormItem>
          </FormField>

          <Button
            type="submit"
            class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-base shadow-sm"
            :disabled="isLoading || isExporting"
          >
            <span v-if="!isLoading">استيراد بيانات الفواتير</span>
            <span v-else class="flex items-center justify-center">
              <Loader2 class="w-4 h-4 mr-2 animate-spin" />جاري استيراد الفواتير
            </span>
          </Button>
        </form>

        <div
          v-if="values.BRANCH_NAME"
          class="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
        >
          <h3 class="text-sm font-medium text-gray-700 mb-2">تفاصيل الاتصال</h3>
          <div class="text-sm text-gray-600 space-y-1">
            <div>المستخدم: {{ connectionData.user }}</div>
            <div>سلسلة الاتصال: {{ connectionData.connectionString }}</div>
          </div>
        </div>
      </div>

      <ExcelImport @import="handleImportedBills" />

      <!-- Data Preview Card -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200 lg:col-span-2">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center">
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
                  d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-semibold text-gray-800">عرض بيانات الفواتير</h2>
              <p class="text-gray-500 text-sm mt-1" v-if="processedBills.length">
                تم استيراد {{ processedBills.length }} فاتورة
              </p>
            </div>
          </div>
          <div
            v-if="processedBills.length"
            class="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
          >
            جاهز للحفظ
          </div>
        </div>

        <!-- Using the improved table component -->
        <DataTable
          :columns="columns"
          :data="processedBills"
          title="الفواتير المستوردة"
          :description="`إجمالي الفواتير: ${processedBills.length}`"
        />

        <form @submit.prevent="importBills" class="mt-6">
          <Button
            type="submit"
            class="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-medium text-base shadow-sm"
            :disabled="isLoading || isExporting || processedBills.length === 0"
          >
            <span v-if="!isExporting">حفظ البيانات في النظام</span>
            <span v-else class="flex items-center justify-center">
              <Loader2 class="w-4 h-4 mr-2 animate-spin" />يتم الأن حفظ البيانات
            </span>
          </Button>
        </form>
      </div>
    </div>

    <!-- Footer -->
    <!-- <div class="mt-8 text-center text-gray-500 text-sm">
      <p>© 2023 نظام إدارة الفواتير والتحصيل. جميع الحقوق محفوظة.</p>
    </div> -->
  </div>
</template>

<style>
/* Custom styling for a more polished look */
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
