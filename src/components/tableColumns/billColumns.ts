import type { Bill } from '@/types/Bill'
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { unknown } from 'zod'

export const columns: ColumnDef<Bill>[] = [
  {
    accessorKey: 'CONTRACT_NO',
    header: () => h('div', { class: 'text-right' }, 'رقم المشترك'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.CONTRACT_NO)
    },
  },
  {
    accessorKey: 'DATE_OF_LAST_PAY',
    header: () => h('div', { class: 'text-right' }, 'تاريخ اخر دفعة'),
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'text-right font-medium' },
        row.original.DATE_OF_LAST_PAY
          ? new Date(row.original.DATE_OF_LAST_PAY).toLocaleDateString()
          : '',
      )
    },
  },

  {
    accessorKey: 'AMT_OF_LAST_PAY ',
    header: () => h('div', { class: 'text-right' }, 'قيمة اخر دفعة'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.AMT_OF_LAST_PAY)
    },
  },
  {
    accessorKey: 'TOT_AMT_OWED ',
    header: () => h('div', { class: 'text-right' }, ' قيمة المديونية'),
    cell: ({ row }) => {
      return h('div', { class: 'text-right font-medium' }, row.original.TOT_AMT_OWED)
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
    accessorKey: 'DATE_OF_LAST_PAY ',
    header: () => h('div', { class: 'text-right' }, 'تاريخ أخر دفعة'),
    cell: ({ row }) => {
      // Get the date value from the row data
      const dateValue = row.original.DATE_OF_LAST_PAY

      // Check if the value is a valid date string and not a Date object
      if (typeof dateValue === 'string') {
        // Convert the string to a Date object
        const dateObject = new Date(dateValue)

        // Check if the conversion was successful before formatting
        if (!isNaN(dateObject.getTime())) {
          return h(
            'div',
            { class: 'text-right font-medium' },
            dateObject.toLocaleDateString('en-US'),
          )
        }
      }

      // Handle cases where the value is null, undefined, or an invalid date string
      return h('div', { class: 'text-right font-medium' }, '') // or 'N/A'
    },
  },
]
