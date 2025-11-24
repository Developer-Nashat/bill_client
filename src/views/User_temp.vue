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
import { columns } from '@/components/tableColumns/userColumns'
import DataTable from '@/components/customTable/table.vue'
import MainLayout from '@/layouts/MainLayout.vue'

const users = ref<User[]>([])
const branches = ref<Branch[]>([])
const cashiers = ref<Cashier[]>([])
const isLoading = ref(false)
const isDialogOpen = ref(false)
const isEditMode = ref(false)
const errorMessage = ref('')

const formData = ref<Partial<User>>({
  USER_NAME: '',
  USER_PASSWORD: '',
  FULL_NAME: '',
  IS_ACTIVE: 1,
  BRANCH_NO: 0,
  CASHIER_NO: undefined,
  ACTIVE_BRANCH: 0,
})

const { showSuccessToast, showErrorToast } = useToast()

// Load data on mount
onMounted(async () => {
  await Promise.all([loadUsers(), loadBranches(), loadCashiers()])
})

const loadUsers = async () => {
  isLoading.value = true
  try {
    const response = await userService.getUsers()
    users.value = response.data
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
    // You may need to adjust this based on your cashierService implementation
    const response = await cashierService.getCashiers({})
    cashiers.value = Array.isArray(response) ? response : []
  } catch (err) {
    console.error('Failed to load cashiers:', err)
  }
}

const openCreateDialog = () => {
  isEditMode.value = false
  formData.value = {
    USER_NAME: '',
    USER_PASSWORD: '',
    FULL_NAME: '',
    IS_ACTIVE: 1,
    BRANCH_NO: 0,
    CASHIER_NO: undefined,
    ACTIVE_BRANCH: 0,
  }
  isDialogOpen.value = true
}

const openEditDialog = (user: User) => {
  isEditMode.value = true
  formData.value = { ...user }
  isDialogOpen.value = true
}

const handleSubmit = async () => {
  if (!formData.value.USER_NAME || !formData.value.USER_PASSWORD) {
    showErrorToast('الرجاء ملء جميع الحقول المطلوبة')
    return
  }

  isLoading.value = true
  try {
    if (isEditMode.value && formData.value.USER_ID) {
      await userService.updateUser(formData.value.USER_ID, formData.value)
      showSuccessToast('تم تحديث المستخدم بنجاح')
    } else {
      await userService.createUser(formData.value as Omit<User, 'USER_ID'>)
      showSuccessToast('تم إنشاء المستخدم بنجاح')
    }
    isDialogOpen.value = false
    await loadUsers()
  } catch (err) {
    const error = err as { response: { data: { message: string } } }
    showErrorToast(error.response?.data?.message || 'فشل في حفظ المستخدم')
  } finally {
    isLoading.value = false
  }
}

const handleDelete = async (userId: number) => {
  if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
    return
  }

  isLoading.value = true
  try {
    await userService.deleteUser(userId)
    showSuccessToast('تم حذف المستخدم بنجاح')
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
  return Array.isArray(cashiers.value) ? cashiers.value : []
})
</script>

<template>
  <MainLayout>
    <div class="min-h-screen bg-gray-50">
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
          >
            <template #actions="{ row }">
              <div class="flex items-center gap-2">
                <Button
                  @click="toggleUserStatus(row)"
                  variant="outline"
                  size="sm"
                  :disabled="isLoading"
                  :title="row.IS_ACTIVE === 1 ? 'تعطيل المستخدم' : 'تفعيل المستخدم'"
                >
                  <Shield v-if="row.IS_ACTIVE === 1" class="w-4 h-4 text-green-600" />
                  <ShieldOff v-else class="w-4 h-4 text-red-600" />
                </Button>
                <Button
                  @click="openEditDialog(row)"
                  variant="outline"
                  size="sm"
                  :disabled="isLoading"
                >
                  <Pencil class="w-4 h-4" />
                </Button>
                <Button
                  @click="handleDelete(row.USER_ID)"
                  variant="outline"
                  size="sm"
                  class="text-red-600 hover:text-red-700 hover:bg-red-50"
                  :disabled="isLoading"
                >
                  <Trash2 class="w-4 h-4" />
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </div>

      <!-- Create/Edit Dialog -->
      <Dialog v-model:open="isDialogOpen">
        <DialogContent class="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle class="text-right text-xl">
              {{ isEditMode ? 'تعديل مستخدم' : 'إضافة مستخدم جديد' }}
            </DialogTitle>
            <DialogDescription class="text-right">
              {{ isEditMode ? 'قم بتعديل بيانات المستخدم' : 'قم بإدخال بيانات المستخدم الجديد' }}
            </DialogDescription>
          </DialogHeader>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Username -->
              <div class="space-y-2">
                <Label for="username" class="text-right block">اسم المستخدم *</Label>
                <Input
                  id="username"
                  v-model="formData.USER_NAME"
                  type="text"
                  placeholder="اسم المستخدم"
                  required
                  class="text-right"
                />
              </div>

              <!-- Password -->
              <div class="space-y-2">
                <Label for="password" class="text-right block">كلمة المرور *</Label>
                <Input
                  id="password"
                  v-model="formData.USER_PASSWORD"
                  type="password"
                  placeholder="كلمة المرور"
                  :required="!isEditMode"
                  class="text-right"
                />
              </div>

              <!-- Full Name -->
              <div class="space-y-2 md:col-span-2">
                <Label for="fullname" class="text-right block">الاسم الكامل</Label>
                <Input
                  id="fullname"
                  v-model="formData.FULL_NAME"
                  type="text"
                  placeholder="الاسم الكامل"
                  class="text-right"
                />
              </div>

              <!-- Branch -->
              <div class="space-y-2">
                <Label for="branch" class="text-right block">الفرع</Label>
                <Select v-model="formData.BRANCH_NO">
                  <SelectTrigger id="branch">
                    <SelectValue placeholder="اختر الفرع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>الفروع</SelectLabel>
                      <SelectItem
                        v-for="branch in branchesArray"
                        :key="branch.BRANCH_NO"
                        :value="branch.BRANCH_NO"
                      >
                        {{ branch.BRANCH_NAME }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <!-- Cashier -->
              <div class="space-y-2">
                <Label for="cashier" class="text-right block">أمين الصندوق</Label>
                <Select v-model="formData.CASHIER_NO">
                  <SelectTrigger id="cashier">
                    <SelectValue placeholder="اختر أمين الصندوق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>أمناء الصندوق</SelectLabel>
                      <SelectItem
                        v-for="cashier in cashiersArray"
                        :key="cashier.CASHIER_NO"
                        :value="cashier.CASHIER_NO"
                      >
                        {{ cashier.CASHIER_NAME }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <!-- Active Branch -->
              <div class="space-y-2">
                <Label for="activeBranch" class="text-right block">الفرع النشط</Label>
                <Select v-model="formData.ACTIVE_BRANCH">
                  <SelectTrigger id="activeBranch">
                    <SelectValue placeholder="اختر الفرع النشط" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>الفروع</SelectLabel>
                      <SelectItem
                        v-for="branch in branchesArray"
                        :key="branch.BRANCH_NO"
                        :value="branch.BRANCH_NO"
                      >
                        {{ branch.BRANCH_NAME }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <!-- Is Active -->
              <div class="space-y-2">
                <Label for="isActive" class="text-right block">الحالة</Label>
                <Select v-model="formData.IS_ACTIVE">
                  <SelectTrigger id="isActive">
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>الحالة</SelectLabel>
                      <SelectItem :value="1">نشط</SelectItem>
                      <SelectItem :value="0">غير نشط</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter class="gap-2">
              <Button
                type="button"
                variant="outline"
                @click="isDialogOpen = false"
                :disabled="isLoading"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                class="bg-indigo-600 hover:bg-indigo-700 text-white"
                :disabled="isLoading"
              >
                <span v-if="!isLoading">{{ isEditMode ? 'تحديث' : 'إضافة' }}</span>
                <span v-else class="flex items-center justify-center">
                  <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                  جاري الحفظ...
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  </MainLayout>
</template>

<style scoped>
body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
</style>
