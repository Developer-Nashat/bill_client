import type { UserPermission, Page, Branch } from '@/types/types'
import api from '@/utils/api'

export interface UserPermissionsResponse {
  permissions: UserPermission[]
  pages: Page[]
  branches: Branch[]
}

export default {
  // Get user permissions with details
  getUserPermissions(userId: number): Promise<{ data: UserPermissionsResponse }> {
    return api.get(`/user-permission/user/${userId}/permissions`)
  },

  // Get available pages and branches for permissions
  getAvailableData(): Promise<{ data: { pages: Page[]; branches: Branch[] } }> {
    return api.get('/user-permission/permissions/available-data')
  },

  // Update permissions in bulk
  updatePermissionsBulk(
    userId: number,
    permissions: UserPermission[],
  ): Promise<{ message: string }> {
    return api.post(`/user-permission/user/${userId}/permissions/bulk`, { permissions })
  },

  // Get permissions by user ID and branch
  getPermissionsByUserID(userId: number, branchNo: number): Promise<{ data: UserPermission[] }> {
    return api.get('/user-permission/UserPermissionByUserID', {
      params: { user_id: userId, branch_no: branchNo },
    })
  },

  // Get permissions by form ID
  getPermissionsByFormID(
    userId: number,
    formId: number,
    branchNo: number,
  ): Promise<{ data: UserPermission[] }> {
    return api.get('/user-permission/UserPermissionByFormID', {
      params: { user_id: userId, form_id: formId, branch_no: branchNo },
    })
  },

  // Create or update single permission
  upsertPermission(
    permissionData: Partial<UserPermission>,
  ): Promise<{ message: string; data: any }> {
    return api.post('/user-permission/createUserPermission', permissionData)
  },

  // Delete permission
  deletePermission(
    userId: number,
    branchNo: number,
    formNo: number,
  ): Promise<{ message: string; data: any }> {
    return api.delete('/user-permission/deleteUserPermission', {
      data: { USER_ID: userId, BRANCH_NO: branchNo, FORM_NO: formNo },
    })
  },
}
