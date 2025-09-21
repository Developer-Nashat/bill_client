import { toast } from 'vue-sonner'

export function useToast() {
  const showErrorToast = (message = 'حدث خطاء ، يرجى المحاولة لاحقًا') => {
    toast.error(message, {
      style: {
        background: 'var(--color-destructive)',
        color: 'rgb(255, 255, 255)',
      },
      position: 'top-center',
    })
  }

  const showSuccessToast = (message: string = 'تم بنجاح') => {
    toast.success(message, {
      style: {
        background: 'rgb(76, 175, 80)',
        color: 'rgb(255, 255, 255)',
      },
      position: 'top-center',
    })
  }

  const showInfoToast = (message: string = 'تم بنجاح') => {
    toast.info(message, {
      style: {
        background: 'rgb(100, 81, 246)',
        color: 'rgb(255, 255, 255)',
      },
      position: 'top-center',
    })
  }

  return {
    showErrorToast,
    showSuccessToast,
    showInfoToast,
  }
}
