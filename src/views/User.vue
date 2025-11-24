<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/composables/useToast'
import userService from '@/services/userService'
import branchService from '@/services/branchService'
import cashierService from '@/services/cashierService'
import type { User, Branch, Cashier } from '@/types/types'
import { Loader2, Plus, Pencil, Trash2, UserPlus, Shield, ShieldOff } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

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

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form'
import { ChevronsUpDown, Check } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { createColumns } from '@/components/tableColumns/userColumns'
import DataTable from '@/components/customTable/table.vue'
import { useAuthStore } from '@/stores/auth'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import z from 'zod'
import SearchableSelect from '@/components/SearchableSelect.vue'

const users = ref<User[]>([])
const branches = ref<Branch[]>([])
const cashiers = ref<Cashier[]>([])
const isLoading = ref(false)
const isDialogOpen = ref(false)
const isDeleteDialogOpen = ref(false)
const isEditMode = ref(false)
const userToDelete = ref<User | null>(null)
const errorMessage = ref('')
const openBranch = ref(false)
const openCashier = ref(false)
const openActiveBranch = ref(false)

const formData = ref<Partial<User>>({
  USER_NAME: '',
  USER_PASSWORD: '',
  FULL_NAME: '',
  IS_ACTIVE: 1,
  BRANCH_NO: 0,
  CASHIER_NO: undefined,
  ACTIVE_BRANCH: 0,
})

const auth = useAuthStore()

const { showSuccessToast, showErrorToast } = useToast()

// Load data on mount
onMounted(async () => {
  await Promise.all([loadUsers(), loadBranches(), loadCashiers()])
})

const convertToArray = (data: any): any[] => {
  if (Array.isArray(data)) {
    return data
  } else if (data && typeof data === 'object') {
    return Object.values(data)
  } else {
    return []
  }
}

// const cashiersArray = computed(() => {
//   if (Array.isArray(cashiers.value)) {
//     return cashiers.value
//   } else if (cashiers.value && typeof cashiers.value === 'object') {
//     return [cashiers.value]
//   } else {
//     return []
//   }
// })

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

const loadUsers = async () => {
  isLoading.value = true
  try {
    const response = await userService.getAllUsersByBranch(auth.user!.BRANCH_NO)

    console.log('🔍 Raw users data:', response.data.users)

    // Use the conversion function
    users.value = convertToArray(response.data.users)

    console.log('✅ Converted users array:', users.value)
    console.log('✅ Number of users:', users.value.length)

    // If still empty, try other possible locations
    if (users.value.length === 0) {
      console.log('🔍 Trying alternative data locations...')

      // Try response.data.data
      if (response.data.data) {
        users.value = convertToArray(response.data.data)
        console.log('✅ Found users in response.data.data:', users.value)
      }

      // Try response.data directly if it's an object
      if (users.value.length === 0 && typeof response.data === 'object') {
        users.value = convertToArray(response.data)
        console.log('✅ Found users in response.data:', users.value)
      }
    }
  } catch (err) {
    const error = err as { response: { data: { message: string } } }
    errorMessage.value = error.response?.data?.message || 'فشل في تحميل المستخدمين'
    showErrorToast(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

const loadBranches = async () => {
  try {
    const response = await branchService.getBranches()
    branches.value = response.data
  } catch (err) {
    console.error('Failed to load branches:', err)
  }
}

const loadCashiers = async () => {
  try {
    const response = await cashierService.getCashiersByBranchNo(auth.user!.BRANCH_NO!)
    cashiers.value = response
  } catch (err) {
    console.error('Failed to load cashiers:', err)
  }
}

const fetchCashiersForBranch = async (branchId: number) => {
  if (!branchId) {
    cashiers.value = []
    return
  }
  try {
    const response = await cashierService.getCashiersByBranchNo(branchId)
    cashiers.value = response
  } catch (err) {
    console.error('Failed to load cashiers', err)
    cashiers.value = []
  }
}

const onBranchChange = (newBranchId: any) => {
  // A. Update the Form Data
  formData.value.BRANCH_NO = newBranchId

  // B. Reset the Cashier selection (because the old cashier doesn't belong to the new branch)
  formData.value.CASHIER_NO = undefined

  // C. Update VeeValidate (if you are using validation)
  const branch = branches.value.find((b) => b.BRANCH_NO === newBranchId)
  if (branch) {
    setFieldValue('BRANCH_NAME', branch.BRANCH_NAME)
    setFieldValue('BRANCH_NO', branch.BRANCH_NO)
  }

  // D. Fetch the new list of cashiers
  fetchCashiersForBranch(newBranchId)
}

const openCreateDialog = async () => {
  isEditMode.value = false
  const defaultBranch = auth.user?.BRANCH_NO || 0

  formData.value = {
    USER_NAME: '',
    USER_PASSWORD: '',
    FULL_NAME: '',
    IS_ACTIVE: 1,
    BRANCH_NO: defaultBranch,
    CASHIER_NO: undefined,
    ACTIVE_BRANCH: defaultBranch,
  }

  // Load cashiers for the initial branch
  await fetchCashiersForBranch(defaultBranch)
  isDialogOpen.value = true
}

const openEditDialog = async (user: User) => {
  isEditMode.value = true
  formData.value = { ...user, USER_PASSWORD: '' }

  // Load cashiers for the user's existing branch
  if (user.BRANCH_NO) {
    await fetchCashiersForBranch(user.BRANCH_NO)
  } else {
    cashiers.value = []
  }

  isDialogOpen.value = true
}

const openDeleteDialog = (user: User) => {
  userToDelete.value = user
  isDeleteDialogOpen.value = true
}

const handleSubmit = async () => {
  if (!formData.value.USER_NAME || (!isEditMode.value && !formData.value.USER_PASSWORD)) {
    showErrorToast('الرجاء ملء جميع الحقول المطلوبة')
    return
  }

  console.log('User Data', formData.value)

  isLoading.value = true
  try {
    if (isEditMode.value && formData.value.USER_ID) {
      // For update, only include password if it was changed
      const updateData = { ...formData.value }
      if (!updateData.USER_PASSWORD) {
        delete updateData.USER_PASSWORD
      }

      console.clear()

      console.log('🔄 Updating user with data:', updateData)
      await userService.updateUser(formData.value.USER_ID, updateData)
      showSuccessToast('تم تحديث المستخدم بنجاح')
    } else {
      console.log('🆕 Creating user with data:', formData.value)
      await userService.createUser(formData.value as Omit<User, 'USER_ID'>)
      showSuccessToast('تم إنشاء المستخدم بنجاح')
    }
    isDialogOpen.value = false
    await loadUsers()
  } catch (err: any) {
    console.error('❌ Error saving user:', err)
    console.error('❌ Error response:', err.response?.data)

    const error = err as { response: { data: { message: string; errors?: any } } }
    const errorMessage = error.response?.data?.message || 'فشل في حفظ المستخدم'

    // Show validation errors if they exist
    if (error.response?.data?.errors) {
      const validationErrors = error.response.data.errors
        .map((error: any) => error.msg || error.message)
        .join(', ')
      showErrorToast(`${errorMessage}: ${validationErrors}`)
    } else {
      showErrorToast(errorMessage)
    }
  } finally {
    isLoading.value = false
  }
}

const handleDelete = async () => {
  if (!userToDelete.value) return

  isLoading.value = true
  try {
    await userService.deleteUser(userToDelete.value.USER_ID)
    showSuccessToast('تم حذف المستخدم بنجاح')
    isDeleteDialogOpen.value = false
    userToDelete.value = null
    await loadUsers()
  } catch (err) {
    const error = err as { response: { data: { message: string } } }
    showErrorToast(error.response?.data?.message || 'فشل في حذف المستخدم')
  } finally {
    isLoading.value = false
  }
}

const toggleUserStatus = async (user: User) => {
  isLoading.value = true
  try {
    const newStatus = user.IS_ACTIVE === 1 ? 0 : 1
    await userService.toggleUserStatus(user.USER_ID, newStatus)
    showSuccessToast(`تم ${newStatus === 1 ? 'تفعيل' : 'تعطيل'} المستخدم بنجاح`)
    await loadUsers()
  } catch (err) {
    console.clear()
    console.log('user', user)
    console.error('❌ Error toggling user status:', err)
    const error = err as { response: { data: { message: string } } }
    showErrorToast(error.response?.data?.message || 'فشل في تغيير حالة المستخدم')
  } finally {
    isLoading.value = false
  }
}

const branchesArray = computed(() => {
  return Array.isArray(branches.value) ? branches.value : []
})

const cashiersArray = computed(() => {
  // return Array.isArray(cashiers.value) ? cashiers.value : []

  if (Array.isArray(cashiers.value)) {
    return cashiers.value
  } else if (cashiers.value && typeof cashiers.value === 'object') {
    return [cashiers.value]
  } else {
    return []
  }
})

const columns = createColumns({
  onToggleStatus: toggleUserStatus,
  onEdit: openEditDialog,
  onDelete: openDeleteDialog,
})
</script>

<template>
  <!-- Header -->
  <div class="bg-white rounded-xl shadow-sm p-4 mb-6 border border-gray-200">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
          <UserPlus class="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800">إدارة المستخدمين</h1>
          <p class="text-gray-500 text-sm mt-1">إضافة وتعديل وحذف المستخدمين</p>
        </div>
      </div>
      <Button
        @click="openCreateDialog"
        class="bg-indigo-600 hover:bg-indigo-700 text-white"
        :disabled="isLoading"
      >
        <Plus class="w-4 h-4 mr-2" />
        إضافة مستخدم جديد
      </Button>
    </div>
  </div>

  <!-- Users Table -->
  <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <div v-if="isLoading && users.length === 0" class="text-center py-12">
      <Loader2 class="w-8 h-8 animate-spin mx-auto text-indigo-600" />
      <p class="text-gray-500 mt-4">جاري تحميل المستخدمين...</p>
    </div>

    <div v-else>
      <DataTable
        :columns="columns"
        :data="users"
        title="قائمة المستخدمين"
        :description="`إجمالي المستخدمين: ${users.length}`"
      />
    </div>
  </div>

  <!-- Create/Edit Dialog -->
  <Dialog v-model:open="isDialogOpen">
    <DialogContent class="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
      <DialogHeader class="pb-4 border-b border-gray-200">
        <DialogTitle class="text-right text-xl font-bold text-gray-800">
          {{ isEditMode ? 'تعديل مستخدم' : 'إضافة مستخدم جديد' }}
        </DialogTitle>
        <DialogDescription class="text-right text-gray-600 mt-2">
          {{ isEditMode ? 'قم بتعديل بيانات المستخدم' : 'قم بإدخال بيانات المستخدم الجديد' }}
        </DialogDescription>
      </DialogHeader>
      <div class="max-h-[80vh] overflow-y-auto px-1">
        <form @submit.prevent="handleSubmit" class="py-2">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Username -->
            <div class="space-y-3">
              <Label for="username" class="text-right block text-sm font-medium text-gray-700">
                اسم المستخدم *
              </Label>
              <Input
                id="username"
                v-model="formData.USER_NAME"
                type="text"
                placeholder="أدخل اسم المستخدم"
                required
                class="text-right w-full h-11 px-4 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                autocomplete="username"
              />
            </div>

            <!-- Password -->
            <div class="space-y-3">
              <Label for="password" class="text-right block text-sm font-medium text-gray-700">
                كلمة المرور {{ isEditMode ? '(اختياري)' : '*' }}
              </Label>
              <Input
                id="password"
                v-model="formData.USER_PASSWORD"
                type="password"
                :placeholder="
                  isEditMode ? 'اتركه فارغاً للحفاظ على كلمة المرور' : 'أدخل كلمة المرور'
                "
                :required="!isEditMode"
                class="text-right w-full h-11 px-4 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                :autocomplete="isEditMode ? 'new-password' : 'current-password'"
              />
            </div>

            <!-- Full Name -->
            <div class="space-y-3 md:col-span-2">
              <Label for="fullname" class="text-right block text-sm font-medium text-gray-700">
                الاسم الكامل
              </Label>
              <Input
                id="fullname"
                v-model="formData.FULL_NAME"
                type="text"
                placeholder="أدخل الاسم الكامل"
                class="text-right w-full h-11 px-4 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                autocomplete="name"
              />
            </div>

            <!-- Branch -->
            <div class="space-y-3">
              <FormField name="branches">
                <FormItem class="flex flex-col">
                  <SearchableSelect
                    label="الفرع *"
                    :items="branchesArray"
                    :model-value="formData.BRANCH_NO"
                    @update:model-value="onBranchChange"
                    item-value="BRANCH_NO"
                    item-label="BRANCH_NAME"
                    placeholder="اختر الفرع..."
                    search-placeholder="ابحث عن فرع..."
                  />
                  <FormMessage class="text-red-500 text-xs mt-1" />
                </FormItem>
              </FormField>
            </div>

            <!-- Cashier -->
            <div class="space-y-3">
              <FormField name="cashier">
                <FormItem class="flex flex-col">
                  <SearchableSelect
                    label="أمين الصندوق"
                    :items="cashiersArray"
                    v-model="formData.CASHIER_NO"
                    item-value="CASHIER_NO"
                    item-label="CASHIER_NAME"
                    placeholder="اختر أمين الصندوق..."
                    search-placeholder="ابحث عن أمين صندوق..."
                    empty-text="لا يوجد أمناء صندوق لهذا الفرع"
                  />
                  <FormMessage class="text-red-500 text-xs mt-1" />
                </FormItem>
              </FormField>
            </div>

            <!-- Active Branch -->
            <div class="space-y-3">
              <FormField name="activeBranch">
                <FormItem class="flex flex-col">
                  <SearchableSelect
                    label="فرع نشط"
                    :items="branchesArray"
                    v-model="formData.ACTIVE_BRANCH"
                    item-value="BRANCH_NO"
                    item-label="BRANCH_NAME"
                  />
                  <FormMessage class="text-red-500 text-xs mt-1" />
                </FormItem>
              </FormField>
            </div>

            <!-- Is Active -->
            <div class="space-y-3">
              <Label for="isActive" class="text-right block text-sm font-medium text-gray-700">
                الحالة
              </Label>
              <Select v-model="formData.IS_ACTIVE">
                <SelectTrigger
                  id="isActive"
                  class="w-full h-11 text-right border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent class="text-right">
                  <SelectGroup>
                    <SelectLabel class="text-right">الحالة</SelectLabel>
                    <SelectItem :value="1" class="text-right">نشط</SelectItem>
                    <SelectItem :value="0" class="text-right">غير نشط</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter class="gap-3 pt-6 mt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              @click="isDialogOpen = false"
              :disabled="isLoading"
              class="h-11 px-6 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              class="bg-indigo-600 hover:bg-indigo-700 text-white h-11 px-6 font-medium"
              :disabled="isLoading"
            >
              <span v-if="!isLoading" class="flex items-center gap-2">
                <Plus v-if="!isEditMode" class="w-4 h-4" />
                {{ isEditMode ? 'تحديث' : 'إضافة' }}
              </span>
              <span v-else class="flex items-center justify-center gap-2">
                <Loader2 class="w-4 h-4 animate-spin" />
                جاري الحفظ...
              </span>
            </Button>
          </DialogFooter>
        </form>
      </div>
    </DialogContent>
  </Dialog>

  <!-- Delete Confirmation Dialog -->
  <Dialog v-model:open="isDeleteDialogOpen">
    <DialogContent class="sm:max-w-[450px]">
      <DialogHeader class="pb-4">
        <div class="flex items-center gap-3 text-red-600 pr-8">
          <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <Trash2 class="w-5 h-5" />
          </div>
          <DialogTitle class="text-right text-xl font-bold">تأكيد الحذف</DialogTitle>
        </div>
        <DialogDescription class="text-right text-gray-600 mt-3 text-base">
          هل أنت متأكد من أنك تريد حذف المستخدم
          <strong class="text-gray-800"
            >"{{ userToDelete?.FULL_NAME || userToDelete?.USER_NAME }}"</strong
          >؟
          <br />
          <span class="text-red-500 font-medium mt-2 block">هذا الإجراء لا يمكن التراجع عنه.</span>
        </DialogDescription>
      </DialogHeader>

      <DialogFooter class="gap-3 pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="outline"
          @click="isDeleteDialogOpen = false"
          :disabled="isLoading"
          class="h-11 px-6 border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          إلغاء
        </Button>
        <Button
          type="button"
          variant="destructive"
          @click="handleDelete"
          :disabled="isLoading"
          class="h-11 px-6 font-medium"
        >
          <span v-if="!isLoading" class="flex items-center gap-2">
            <Trash2 class="w-4 h-4" />
            حذف
          </span>
          <span v-else class="flex items-center justify-center gap-2">
            <Loader2 class="w-4 h-4 animate-spin" />
            جاري الحذف...
          </span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Improved dialog scroll behavior */
:deep(.dialog-content) {
  border-radius: 12px;
}

/* Better input focus states */
:deep(.input:focus) {
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

/* Improved select styling */
:deep(.select-trigger) {
  border-radius: 8px;
}

/* Better button transitions */
:deep(.button) {
  transition: all 0.2s ease-in-out;
}

/* Improved table responsiveness */
@media (max-width: 768px) {
  .grid-cols-1.md\:grid-cols-2 {
    grid-template-columns: 1fr;
  }
}
</style>
