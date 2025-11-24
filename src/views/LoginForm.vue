<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuthStore } from '@/stores/auth'
import branchService from '@/services/branchService'

import logo from '@/assets/PEC.png'
import { useToast } from '@/composables/useToast'
import type { Branch } from '@/types/types'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const { showSuccessToast, showErrorToast } = useToast()

const branches = ref<Branch[]>([])
const error = ref('')
const formData = ref({
  user_id: '',
  user_password: '',
  branch_no: '',
  remember_me: false,
})

const isLoading = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  try {
    isLoading.value = true
    const response = await branchService.getBranches()
    branches.value = response.data
  } catch (err) {
    const error = err as { response: { data: { message: string } } }
    console.log(err)
    errorMessage.value = error.response?.data?.message || 'Failed to load branches'
    showErrorToast(errorMessage.value)
  } finally {
    isLoading.value = false
  }
})

const handleSubmit = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    await auth.login(formData.value)
    showSuccessToast('تم تسجيل الدخول بنجاح' + '\n' + 'مرحباً بعودتك!')

    // Navigation will be handled by the auth store's redirectAfterLogin method
  } catch (error: any) {
    errorMessage.value = error || 'فشل تسجيل الدخول - الرجاء التأكد من بيانات الدخول'
    showErrorToast(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <!-- <AuthLayout> -->
  <div
    class="min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#dfe7ef] flex items-center justify-center p-4"
  >
    <div
      class="w-full max-w-6xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row"
    >
      <!-- Left Section - System Info -->
      <div
        class="bg-gradient-to-b from-indigo-700 to-indigo-600 text-white p-8 md:p-12 flex flex-col items-center justify-center md:w-1/2"
      >
        <div class="flex flex-col items-center text-center space-y-6">
          <div class="bg-white p-3 rounded-full shadow-lg">
            <img :src="logo" alt="شعار المؤسسة" class="rounded-full w-24 h-24 object-contain" />
          </div>

          <div>
            <h1 class="text-3xl font-bold mb-2">نظام تحصيل الفواتير</h1>
            <h2 class="text-xl font-semibold text-indigo-100">إدارة وتتبع مدفوعات المشتركين</h2>
          </div>

          <p class="text-indigo-100 max-w-md">
            نظام متكامل لإدارة عمليات تحصيل فواتير الكهرباء، متابعة المدفوعات، وإصدار التقارير
            التفصيلية والإجمالية
          </p>
        </div>

        <div class="mt-8 w-full max-w-xs">
          <div class="flex items-center space-x-2 text-indigo-200">
            <div class="h-px flex-1 bg-indigo-400"></div>
            <span>مميزات النظام</span>
            <div class="h-px flex-1 bg-indigo-400"></div>
          </div>
          <ul class="mt-4 text-sm text-indigo-100 text-right space-y-2">
            <li class="flex items-center">
              <span class="ml-2">• تحصيل فواتير المشتركين</span>
            </li>
            <li class="flex items-center">
              <span class="ml-2">• تقارير تحصيل يومية وتفصيلية</span>
            </li>
            <li class="flex items-center">
              <span class="ml-2">• متابعة حسابات العملاء</span>
            </li>
            <li class="flex items-center">
              <span class="ml-2">• إشعارات الدفع والإيصالات</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Right Section - Login Form -->
      <div class="p-8 md:p-12 flex flex-col justify-center md:w-1/2">
        <div class="mb-8 text-right">
          <h2 class="text-2xl font-bold text-gray-800">تسجيل دخول الموظفين</h2>
          <p class="text-gray-600">الرجاء إدخال بيانات الدخول الخاصة بك</p>
        </div>

        <!-- Show error message if exists -->
        <div v-if="errorMessage" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-700 text-sm text-right">{{ errorMessage }}</p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-5">
          <!-- <div v-if="errorMessage" class="text-sm text-red-500 text-right">
            {{ errorMessage }}
          </div> -->

          <div class="space-y-3 text-right">
            <Label for="branch_no" class="text-gray-700 block"> المنطقة </Label>
            <Select v-model="formData.branch_no">
              <SelectTrigger
                id="branch_no"
                class="w-full py-3 px-4 border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-right"
              >
                <SelectValue placeholder="اختر المنطقة التابع لها" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="branch in branches"
                  :key="branch.BRANCH_NO"
                  :value="branch.BRANCH_NO"
                >
                  {{ branch.BRANCH_NAME }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-3 text-right">
            <Label for="user_id" class="text-gray-700 block"> اسم المستخدم / الرقم الوظيفي </Label>
            <Input
              id="user_id"
              type="text"
              placeholder="أدخل اسم المستخدم أو الرقم الوظيفي"
              required
              v-model="formData.user_id"
              class="py-3 px-4 border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-right"
            />
          </div>

          <div class="space-y-3 text-right">
            <Label for="user_password" class="text-gray-700 block"> كلمة المرور </Label>
            <Input
              id="user_password"
              type="password"
              placeholder="أدخل كلمة المرور"
              required
              v-model="formData.user_password"
              class="py-3 px-4 border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-right"
            />
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                v-model="formData.remember_me"
                class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label for="remember-me" class="mr-2 block text-sm text-gray-700">
                تذكر بيانات الدخول
              </label>
            </div>
            <a href="#" class="text-sm text-indigo-600 hover:text-indigo-800">
              نسيت كلمة المرور؟
            </a>
          </div>

          <Button
            type="submit"
            class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-lg"
            :disabled="isLoading"
          >
            <span v-if="!isLoading">دخول إلى النظام</span>
            <span v-else>جاري تسجيل الدخول...</span>
          </Button>
        </form>

        <div class="mt-6 text-center text-sm text-gray-500">
          <p>
            للإبلاغ عن مشاكل تقنية، يرجى التواصل مع
            <a href="#" class="text-indigo-600 hover:text-indigo-800"> الدعم الفني </a>
          </p>
        </div>
      </div>
    </div>
  </div>
  <!-- </AuthLayout> -->
</template>
