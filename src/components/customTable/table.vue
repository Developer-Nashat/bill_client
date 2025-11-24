<!-- table.vue -->
<script setup lang="ts" generic="TData, TValue">
import type { ColumnDef } from '@tanstack/vue-table'
import {
  FlexRender,
  getCoreRowModel,
  useVueTable,
  getPaginationRowModel,
} from '@tanstack/vue-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ChevronLeftIcon, ChevronRightIcon, Download, Printer } from 'lucide-vue-next'
import Button from '../ui/button/Button.vue'
import { onMounted } from 'vue'

const props = defineProps<{
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  title?: string
  description?: string
}>()

const table = useVueTable({
  get data() {
    return props.data
  },
  get columns() {
    return props.columns
  },

  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
})
</script>

<template>
  <div class="border border-gray-200 rounded-lg overflow-hidden bg-white">
    <!-- Table Header with Title and Actions -->
    <div class="bg-gray-50 px-4 py-3 flex justify-between items-center border-b border-gray-200">
      <div>
        <h3 v-if="title" class="text-lg font-semibold text-gray-800">{{ title }}</h3>
        <p v-if="description" class="text-sm text-gray-600 mt-1">{{ description }}</p>
      </div>
      <!-- <div class="flex space-x-2 rtl:space-x-reverse">
        <Button variant="outline" size="sm" class="text-gray-600">
          <Printer class="h-4 w-4 ml-2" />
          طباعة
        </Button>
        <Button variant="outline" size="sm" class="text-gray-600">
          <Download class="h-4 w-4 ml-2" />
          تصدير
        </Button>
      </div> -->
    </div>

    <!-- Table with horizontal scrolling -->
    <div class="overflow-x-auto">
      <Table class="min-w-full">
        <TableHeader>
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
            class="bg-gray-100"
          >
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="text-gray-700 font-medium py-3 px-4 text-sm border-b border-gray-200"
            >
              <FlexRender
                v-if="!header.isPlaceholder"
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows?.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() ? 'selected' : undefined"
              class="border-b border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                class="py-3 px-4 text-sm"
              >
                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow>
              <TableCell :colspan="columns.length" class="h-24 text-center text-gray-500 py-8">
                <div class="flex flex-col items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-12 w-12 text-gray-400 mb-2"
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
                  <p>لاتوجد بيانات</p>
                  <p class="text-sm text-gray-400 mt-1">قم باستيراد البيانات أولاً</p>
                </div>
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <!-- Pagination and Info -->
    <div
      v-if="table.getRowModel().rows?.length"
      class="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200"
    >
      <div class="text-sm text-gray-700">
        عرض
        <span class="font-medium">{{
          table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1
        }}</span>
        إلى
        <span class="font-medium">{{
          Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            data.length,
          )
        }}</span>
        من <span class="font-medium">{{ data.length }}</span> نتائج
      </div>
      <div class="flex space-x-2 rtl:space-x-reverse">
        <Button
          variant="outline"
          size="sm"
          :disabled="!table.getCanPreviousPage()"
          @click="table.previousPage()"
          class="text-gray-700"
        >
          <ChevronRightIcon class="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="!table.getCanNextPage()"
          @click="table.nextPage()"
          class="text-gray-700"
        >
          <ChevronLeftIcon class="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
