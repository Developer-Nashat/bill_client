// composables/useToast.ts
import { toast } from 'vue-sonner'

export function useToast() {
  const showSuccessToast = (message: string = 'تم بنجاح') => {
    toast.success(message, {
      style: {
        background: 'rgb(76, 175, 80)',
        color: 'rgb(255, 255, 255)',
      },
    })
  }

  return {
    showSuccessToast,
  }
}
