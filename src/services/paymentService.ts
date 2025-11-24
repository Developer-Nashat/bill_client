// src/services/paymentService.js
import type { CustomerPayment } from '@/types/types'
import api from '@/utils/api'

export default {
  // Customer APIs
  getCustomers(branchNo: number) {
    return api.get(`/customer-details/${branchNo}`)
  },

  getCustomerPayments(branchNo: number) {
    return api.get(`/customerPayments/${branchNo}`)
  },

  getMaxSeqNo(branchNo: number) {
    return api.get(`/maxSeqNo/${branchNo}`)
  },

  getCustomerByContract(contract_no: number, branch_no: number) {
    return api.get(`/customer-detail/${contract_no}/${branch_no}`)
  },

  // Payment APIs
  getPayments(params = {}) {
    return api.get('/payments', { params })
  },

  getPaymentByContract(contract_no: number, branch_no: number) {
    return api.get(`/payment/${contract_no}/${branch_no}`)
  },

  createPayment(paymentData: CustomerPayment) {
    return api.post('/payments', paymentData)
  },

  batchCreatePayments(payments: CustomerPayment[]) {
    return api.post('/createBulkCustomerPayments', { data: payments })
  },

  deletePayment(paymentId: String) {
    return api.delete(`/payments/${paymentId}`)
  },
}
