<script setup>
// layouts/MainLayout.vue
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Toaster } from 'vue-sonner'

// مكونات الشريط الجانبي من shadcn-vue
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronDownIcon } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const logout = async () => {
  await authStore.logout()
  router.push('/login')
}

// عناصر القائمة المضمنة في dropdown
const importItems = [
  {
    title: 'استيراد الفواتير',
    to: { name: 'importBill', params: {} },
  },
  {
    title: 'استيراد الفترات',
    to: { name: 'importPeriod', params: {} },
  },
  {
    title: 'استيراد تفاصيل المشتركين',
    to: { name: 'importCustomer', params: {} },
  },
]
</script>

<template>
  <SidebarProvider>
    <div dir="rtl" class="min-h-screen bg-gray-50 flex flex-col">
      <!-- Navbar ثابت -->
      <header class="bg-white shadow-sm sticky top-0 z-40 w-full">
        <div class="flex justify-center w-full">
          <div class="flex justify-between items-center py-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 class="text-xl font-semibold text-gray-900">نظام تحصيل الفواتير</h1>

            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button
                  variant="ghost"
                  class="flex items-center space-x-2 rounded-full p-0 w-10 h-10"
                >
                  <div
                    class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center"
                  >
                    <span class="text-indigo-800 font-medium text-sm">
                      {{ authStore.user?.name?.charAt(0) || 'U' }}
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent class="w-56" align="end">
                <DropdownMenuLabel>حسابي</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem @click="router.push('/profile')"> الملف الشخصي </DropdownMenuItem>
                <DropdownMenuItem @click="router.push('/settings')"> الإعدادات </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem @click="logout" class="text-red-600">
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <!-- محتوى الشريط الجانبي والمحتوى الرئيسي -->
      <div class="flex flex-1 overflow-hidden justify-center">
        <!-- الشريط الجانبي من shadcn-vue -->
        <Sidebar variant="sidebar" class="hidden md:block border-l w-64 flex-shrink-0" side="right">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel
                class="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                القائمة الرئيسية
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton as-child>
                      <router-link
                        to="/dashboard"
                        class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                        active-class="bg-indigo-50 text-indigo-700"
                      >
                        لوحة التحكم
                      </router-link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton as-child>
                      <router-link
                        to="/invoices"
                        class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                        active-class="bg-indigo-50 text-indigo-700"
                      >
                        الفواتير
                      </router-link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <!-- قائمة dropdown للاستيراد -->
                  <Collapsible class="w-full">
                    <CollapsibleTrigger as-child>
                      <SidebarMenuButton
                        class="flex justify-between items-center w-full px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100"
                      >
                        <span>عمليات الاستيراد</span>
                        <ChevronDownIcon class="h-4 w-4 transition-transform duration-200" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent class="mr-6 mt-1 space-y-1">
                      <SidebarMenu>
                        <SidebarMenuItem v-for="item in importItems" :key="item.title">
                          <SidebarMenuButton as-child>
                            <router-link
                              :to="item.to"
                              class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                              active-class="bg-indigo-50 text-indigo-700"
                            >
                              {{ item.title }}
                            </router-link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </SidebarMenu>
                    </CollapsibleContent>
                  </Collapsible>

                  <SidebarMenuItem>
                    <SidebarMenuButton as-child>
                      <router-link
                        :to="{ name: 'Payments', params: {} }"
                        class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                        active-class="bg-indigo-50 text-indigo-700"
                      >
                        تسديدات المشتركين
                      </router-link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton as-child>
                      <router-link
                        to="/reports"
                        class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                        active-class="bg-indigo-50 text-indigo-700"
                      >
                        التقارير
                      </router-link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton as-child>
                      <router-link
                        to="/customers"
                        class="flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-right"
                        active-class="bg-indigo-50 text-indigo-700"
                      >
                        العملاء
                      </router-link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <!-- المحتوى الرئيسي -->
        <main class="flex-1 overflow-auto p-6 flex justify-center">
          <div class="w-full max-w-7xl">
            <slot />
          </div>
        </main>
      </div>

      <Toaster />
    </div>
  </SidebarProvider>
</template>
