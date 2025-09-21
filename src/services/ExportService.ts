// src/services/exportService.ts
import type { ExportRequest } from '@/types/types'
import api from '../utils/api'

export const exportService = {
  async exportCustomerPayments(request: ExportRequest): Promise<Blob> {
    try {
      const response = await api.post<Blob>('/export-customer-payments', request, {
        responseType: 'blob', // Important for file downloads
      })

      return response.data
    } catch (error) {
      throw new Error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  },
}
