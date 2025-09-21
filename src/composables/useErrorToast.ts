// composables/useToast.js
import { toast } from 'vue-sonner'

export function useToast() {
  const showErrorToast = (message = 'حدث خطاء ، يرجى المحاولة لاحقًا') => {
    toast.error(message, {
      style: {
        background: 'var(--color-destructive)',
        color: 'rgb(255, 255, 255)',
      },
    })
  }

  return {
    showErrorToast,
  }
}
