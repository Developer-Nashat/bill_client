import type { User } from '@/types/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Shield, ShieldOff, Pencil, Trash2 } from 'lucide-vue-next'

// Define props interface for actions
interface ActionProps {
  onToggleStatus: (user: User) => void
  onEdit: (user: User) => void
  onDelete: (user: User) => void
}

// Create a function that returns columns with action handlers
export const createColumns = (actions: ActionProps): ColumnDef<User>[] => [
  {
    accessorKey: 'USER_ID',
    header: () => h('div', { class: 'text-right' }, 'رقم المستخدم'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.USER_ID),
  },
  {
    accessorKey: 'USER_NAME',
    header: () => h('div', { class: 'text-right' }, 'اسم المستخدم'),
    cell: ({ row }) => h('div', { class: 'text-right font-medium' }, row.original.USER_NAME),
  },
  {
    accessorKey: 'FULL_NAME',
    header: () => h('div', { class: 'text-right' }, 'الاسم الكامل'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.FULL_NAME || 'غير محدد'),
  },
  {
    accessorKey: 'IS_ACTIVE',
    header: () => h('div', { class: 'text-right' }, 'الحالة'),
    cell: ({ row }) => {
      const isActive = row.original.IS_ACTIVE
      return h(
        Badge,
        {
          variant: isActive === 1 ? 'default' : 'destructive',
          class: 'text-right',
        },
        () => (isActive === 1 ? 'نشط' : 'غير نشط'),
      )
    },
  },
  {
    accessorKey: 'BRANCH_NO',
    header: () => h('div', { class: 'text-right' }, 'الفرع'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.BRANCH_NAME || 'غير محدد'),
  },
  {
    accessorKey: 'CASHIER_NO',
    header: () => h('div', { class: 'text-right' }, 'أمين الصندوق'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.CASHIER_NAME || 'غير محدد'),
  },
  {
    accessorKey: 'ACTIVE_BRANCH',
    header: () => h('div', { class: 'text-right' }, 'الفرع النشط'),
    cell: ({ row }) =>
      h('div', { class: 'text-right font-medium' }, row.original.ACTIVE_BRANCH || 'غير محدد'),
  },
  {
    id: 'actions',
    header: () => h('div', { class: 'text-right' }, 'الإجراءات'),
    cell: ({ row }) => {
      const user = row.original

      return h('div', { class: 'flex items-center gap-2 justify-end' }, [
        h(
          Button,
          {
            variant: 'outline',
            size: 'sm',
            onClick: () => actions.onToggleStatus(user),
            title: user.IS_ACTIVE === 1 ? 'تعطيل المستخدم' : 'تفعيل المستخدم',
          },
          () => [
            user.IS_ACTIVE === 1
              ? h(Shield, { class: 'w-4 h-4 text-green-600' })
              : h(ShieldOff, { class: 'w-4 h-4 text-red-600' }),
          ],
        ),
        h(
          Button,
          {
            variant: 'outline',
            size: 'sm',
            onClick: () => actions.onEdit(user),
            title: 'تعديل المستخدم',
          },
          () => h(Pencil, { class: 'w-4 h-4' }),
        ),
        h(
          Button,
          {
            variant: 'outline',
            size: 'sm',
            class: 'text-red-600 hover:text-red-700 hover:bg-red-50',
            onClick: () => actions.onDelete(user),
            title: 'حذف المستخدم',
          },
          () => h(Trash2, { class: 'w-4 h-4' }),
        ),
      ])
    },
  },
]
