import api from '@/utils/api'
import type { Period } from '@/types/types'

export default {
  async getPeriods(connString: {
    user: string
    password: string
    connectionString: string
  }): Promise<Period[]> {
    const response = await api.post(`/periods`, { connString: connString })
    return response.data
  },

  async exportPeriodsByBranch(periods: Period[], brnch_no: number) {
    const response = await api.post(`/periodTransaction`, { periods, BRANCH_NO: brnch_no })
    return response.data
  },
}
