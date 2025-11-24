// src/services/MasterDailyPaymentService.ts
import type {
  CustomerPayment,
  ProcessPaymentResponse,
  Branch,
  PaymentSearchParams,
  DailyPayments,
  MasterDailyPayments,
} from '@/types/types'
import api from '@/utils/api'

export default {
  // Process payments into master-detail groups
  processDailyPayments(branchNo: number, payments?: CustomerPayment[] | null, connString?: any) {
    return api.post('/process-daily', {
      payments,
      branch_no: branchNo,
      connString,
    })
  },

  // Get real payments data from backend
  getRealPayments(customerPayments: CustomerPayment[]) {
    return api.post('/convert-and-save', customerPayments)
  },

  // Search payments by criteria
  searchPayments(params: PaymentSearchParams) {
    return api.post('/payments/search', params)
  },

  // Get payments by date range
  getPaymentsByDate(branchNo: number, startDate: string, endDate: string, connString?: any) {
    return api.post('/payments/by-date', {
      branch_no: branchNo,
      start_date: startDate,
      end_date: endDate,
      connString,
    })
  },

  // Get today's payments
  getTodaysPayments(branchNo: number, connString?: any) {
    const today = new Date().toISOString().split('T')[0]
    return this.getPaymentsByDate(branchNo, today, today, connString)
  },

  // Get payments by contract number
  getPaymentsByContract(branchNo: number, contractNo: number, connString?: any) {
    return api.post('/payments/by-contract', {
      branch_no: branchNo,
      contract_no: contractNo,
      connString,
    })
  },

  // Get payments by cashier
  getPaymentsByCashier(branchNo: number, cashierNo: number, connString?: any) {
    return api.post('/payments/by-cashier', {
      branch_no: branchNo,
      cashier_no: cashierNo,
      connString,
    })
  },

  // Get master payments (already processed groups)
  getMasterPayments(branchNo: number, connString?: any) {
    return api.post('/payments/master-payments', {
      branch_no: branchNo,
      connString,
    })
  },

  // Get payment statistics
  getPaymentStats(branchNo: number, connString?: any) {
    return api.post('/payments/stats', {
      branch_no: branchNo,
      connString,
    })
  },

  // Validate payments before processing
  validatePayments(payments: CustomerPayment[]) {
    return api.post('/payments/validate', { payments })
  },

  // Get branches
  getBranches() {
    return api.get('/branches')
  },

  // Get master payment by group number
  getMasterPaymentByGroup(mainGroupNo: number) {
    return api.get(`/master-payments/${mainGroupNo}`)
  },

  // Get daily payments by master group number
  getDailyPaymentsByGroup(mainGroupNo: number) {
    return api.get(`/daily-payments/${mainGroupNo}`)
  },

  // Delete master payment group
  deleteMasterPaymentGroup(mainGroupNo: number) {
    return api.delete(`/master-payments/${mainGroupNo}`)
  },

  // Update payment validation status
  updateValidationStatus(mainGroupNo: number, validated: boolean) {
    return api.patch(`/master-payments/${mainGroupNo}/validate`, { validated })
  },

  // Export payments report
  exportPaymentsReport(branchNo: number, startDate: string, endDate: string, connString?: any) {
    return api.post(
      '/payments/export-report',
      {
        branch_no: branchNo,
        start_date: startDate,
        end_date: endDate,
        connString,
      },
      {
        responseType: 'blob', // For file download
      },
    )
  },

  exportMasterDailyPayment(branchNo: number, connString?: any) {
    return api.post('/export-master-daily', {
      branch_no: branchNo,
      connString,
    })
  },
}
