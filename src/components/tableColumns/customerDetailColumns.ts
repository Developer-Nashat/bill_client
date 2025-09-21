import type { CustomerDetail } from '@/types/customerDetail'
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { unknown } from 'zod'

export const columns: ColumnDef<CustomerDetail>[] = [
  {
    accessorKey: 'CONTRACT_NO',
    header: () => h('div', { class: 'text-right' }, 'رقم المشترك'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.CONTRACT_NO)
    },
  },

  {
    accessorKey: 'NAME',
    header: () => h('div', { class: 'text-right' }, 'اسم المشترك'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.NAME)
    },
  },

  {
    accessorKey: 'TYPE_OF_CUSTOMER ',
    header: () => h('div', { class: 'text-right' }, 'نوع التعرفة'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.TYPE_OF_CUSTOMER)
    },
  },

  {
    accessorKey: 'TYPE_NAME ',
    header: () => h('div', { class: 'text-right' }, 'التعرفة'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.TYPE_NAME)
    },
  },
]
