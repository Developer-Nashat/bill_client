<template>
  <div class="overflow-auto border rounded-lg">
    <table class="min-w-full text-right text-sm rtl">
      <thead class="bg-gray-100">
        <tr>
          <th v-for="col in columns" :key="col.key" class="px-4 py-2 font-bold text-gray-700">
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index" class="border-t hover:bg-gray-50">
          <td v-for="col in columns" :key="col.key" class="px-4 py-2 whitespace-nowrap">
            {{ row[col.key] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
interface Column {
  key: string
  label: string
}

defineProps<{
  columns: Column[]
  rows: Record<string, any>[]
}>()
</script>
