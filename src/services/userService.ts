import type { User } from '@/types/types'
import api from '@/utils/api'

export default {
  async getAllUsersByBranch(branchNo: number) {
    const response = await api.get(`/users-in-branch/${branchNo}`)
    return response
  },

  async createUser(user: Omit<User, 'USER_ID'>): Promise<User> {
    const response = await api.post('/createUser', user)
    return response.data
  },

  async updateUser(userId: number, user: Partial<User>): Promise<User> {
    // Include user_id in the request body as required by the backend
    const requestData = {
      ...user,
    }

    console.log('User Request data: ', requestData)
    const response = await api.put('/modifyUser', user)
    return response.data
  },

  async deleteUser(userId: number): Promise<void> {
    const response = await api.delete('/deleteUser', {
      data: { user_id: userId },
    })
    return response.data
  },

  async toggleUserStatus(userId: number, status: number): Promise<void> {
    const response = await api.patch(`/users/${userId}/status`, { is_active: status })
    return response.data
  },

  async getUser(userId: number): Promise<User | null> {
    const response = await api.get(`/users/${userId}`)
    return response.data || null
  },
}
