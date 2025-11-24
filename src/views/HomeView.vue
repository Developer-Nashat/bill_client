<!-- views/Dashboard.vue -->
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { onMounted, ref } from 'vue'

const auth = useAuthStore()
const userData = ref(auth.user)

onMounted(() => {
  console.log('User permissions:', auth.permissions)
  console.log('User pages:', auth.pages)
  console.log('Can user access payments?', auth.hasPageAccess('payments'))
})
</script>

<template>
  <div class="dashboard">
    <h1>لوحة التحكم</h1>

    <div class="user-card">
      <h2>معلومات المستخدم</h2>
      <p><strong>الاسم:</strong> {{ userData?.FULL_NAME }}</p>
      <p><strong>اسم المستخدم:</strong> {{ userData?.USER_NAME }}</p>
      <p><strong>الفرع:</strong> {{ userData?.BRANCH_NO }}</p>
      <p><strong>الكاشير:</strong> {{ userData?.CASHIER_NO }}</p>
    </div>

    <div class="permissions-card">
      <h2>الصلاحيات المتاحة</h2>
      <div v-if="auth.pages.length > 0">
        <h3>الصفحات المسموحة:</h3>
        <ul>
          <li v-for="page in auth.pages" :key="page.ID">
            {{ page.NAME }}
          </li>
        </ul>
      </div>
      <div v-else>
        <p>لا توجد صفحات متاحة</p>
      </div>
    </div>

    <!-- Conditionally show features based on permissions -->
    <div class="features">
      <button
        v-if="auth.hasPageAccess('payments')"
        @click="$router.push('/payments')"
        class="feature-btn"
      >
        إدارة المدفوعات
      </button>

      <button
        v-if="auth.hasPageAccess('import-bill')"
        @click="$router.push('/import-bill')"
        class="feature-btn"
      >
        استيراد الفواتير
      </button>

      <button v-if="auth.canSelect(1)" class="feature-btn">عرض البيانات (صلاحية SELECT)</button>

      <button v-if="auth.canInsert(1)" class="feature-btn">
        إضافة بيانات جديدة (صلاحية INSERT)
      </button>
    </div>
  </div>
</template>
