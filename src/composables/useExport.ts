// src/composables/useExport.ts
import { exportService } from '@/services/ExportService'
import type { ExportRequest } from '@/types/types'
import { ref } from 'vue'

export function useExport() {
  const isExporting = ref(false)
  const error = ref<string | null>(null)

  const downloadFile = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  }

  const exportData = async (request: ExportRequest) => {
    isExporting.value = true
    error.value = null

    try {
      const blob = await exportService.exportCustomerPayments(request)
      const extension = request.format === 'csv' ? 'csv' : 'xlsx'
      const filename = `customer-payments-${request.branch_no}.${extension}`

      downloadFile(blob, filename)
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An unknown error occurred'
      return false
    } finally {
      isExporting.value = false
    }
  }

  return {
    isExporting,
    error,
    exportData,
  }
}
