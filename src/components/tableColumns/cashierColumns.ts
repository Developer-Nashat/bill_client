import type { Cashier } from '@/types/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'

export const columns: ColumnDef<Cashier>[] = [
  {
    accessorKey: 'CASHIER_NO',
    header: () => h('div', { class: 'text-right' }, 'رقم أمين الصندوق'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.CASHIER_NO),
  },
  {
    accessorKey: 'CASHIER_NAME',
    header: () => h('div', { class: 'text-right' }, 'اسم أمين الصندوق'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.CASHIER_NAME),
  },
  {
    accessorKey: 'ADDRESS',
    header: () => h('div', { class: 'text-right' }, 'العنوان'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.ADDRESS),
  },
  {
    accessorKey: 'BRANCH_NO',
    header: () => h('div', { class: 'text-right' }, 'رقم الفرع'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.BRANCH_NO),
  },
  {
    accessorKey: 'BRANCH_NAME',
    header: () => h('div', { class: 'text-right' }, 'اسم الفرع'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.BRANCH_NAME || 'غير محدد'),
  },
]
