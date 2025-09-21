import api from '@/utils/api'

export default {
  getBranches() {
    return api.get('/branches')
  },

  getBranchesByUser() {
    return api.get('/branchByUserId')
  },
}
