import api from '@/utils/api'
import type { Bill } from '@/types/Bill'

export default {
  async getBillsByBranch(
    branch_no: number,
    connString: {
      user: string
      password: string
      connectionString: string
    },
  ): Promise<Bill[]> {
    const response = await api.post(`/bills`, { branch_no, connString })
    return response.data
  },

  async getBillsByContractNo(branch_no: number, contract_no: number): Promise<Bill> {
    const response = await api.get(`/billByContractorNo/${contract_no}/${branch_no}`)
    return response.data
  },

  async exportBillsByBranch(bills: Bill[], brnch_no: number) {
    const response = await api.post(`/billTransaction`, { bills, branch_no: brnch_no })
    return response.data
  },
}
