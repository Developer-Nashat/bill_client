import type { Period } from '@/types/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { unknown } from 'zod'

export const columns: ColumnDef<Period>[] = [
  {
    accessorKey: 'PERIOD_NO',
    header: () => h('div', { class: 'text-right' }, 'رقم الفترة'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.PERIOD_NO),
  },
  {
    accessorKey: 'P_YEAR',
    header: () => h('div', { class: 'text-right' }, 'سنة الفترة'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.P_YEAR),
  },
  {
    accessorKey: 'P_MONTH',
    header: () => h('div', { class: 'text-right' }, 'شهر الفترة'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.P_MONTH),
  },
  {
    accessorKey: 'NO_MONTH_CALC',
    header: () => h('div', { class: 'text-right' }, 'عدد الشهور'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.NO_MONTH_CALC),
  },

  {
    accessorKey: 'ACTIVE',
    header: () => h('div', { class: 'text-right' }, 'نشطة'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.ACTIVE == 1 ? 'نشطة' : 'غير نشطة'),
  },
  {
    accessorKey: 'CLOSED',
    header: () => h('div', { class: 'text-right' }, 'مغلقة'),
    cell: ({ row }) =>
      h(
        'div',
        { class: 'text-right font-medium' },
        row.original.CLOSED == 1 ? 'مغلقة' : 'غير مغلقة',
      ),
  },

  {
    accessorKey: 'TO_MONTH',
    header: () => h('div', { class: 'text-right' }, 'شهر الفترة'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.TO_MONTH),
  },
]
