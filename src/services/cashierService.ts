import api from '@/utils/api'
import type { Cashier } from '@/types/types'

export default {
  async getCashiers(connString: {
    user: string
    password: string
    connectionString: string
  }): Promise<Cashier[]> {
    const response = await api.post(`/cashiers`, { connString: connString })
    return response.data
  },

  // Get cashiers by brnch_no
  async getCashiersByBranchNo(branch_no: number): Promise<Cashier[]> {
    const response = await api.get(`/cashiers-by-branch/${branch_no}`)
    return response.data
  },

  async getCashierById(cashierNo: number): Promise<Cashier | null> {
    try {
      const response = await api.get(`/cashierById/${cashierNo}`)

      // Handle the new response structure with success flag
      if (response.data) {
        return response.data
      } else {
        console.error('Cashier not found or error:', response.data.message)
        return null
      }
    } catch (error) {
      console.error('Error fetching cashier by ID:', error)
      return null
    }
  },

  async exportCashiersByBranch(cashiers: Cashier[], brnch_no: number) {
    const response = await api.post(`/cashierTransaction`, { cashiers, BRANCH_NO: brnch_no })
    return response.data
  },
}
