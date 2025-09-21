import api from '@/utils/api'
import type { CustomerDetail } from '@/types/customerDetail'

export default {
  async getCustomerDetailsByBranch(
    branch_no: number,
    connString: {
      user: string
      password: string
      connectionString: string
    },
  ): Promise<CustomerDetail[]> {
    const response = await api.post(`/customer-details`, { branch_no, connString })
    return response.data
  },

  async exportCustomerDetailsByBranch(customerDetails: CustomerDetail[], brnch_no: number) {
    const response = await api.post(`/CustomerDetailTransaction`, {
      customerDetails,
      branch_no: brnch_no,
    })
    return response.data
  },
}
