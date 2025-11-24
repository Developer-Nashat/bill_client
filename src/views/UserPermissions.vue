<template>
  <div class="permissions-container">
    <div class="permissions-header">
      <h4>User Permissions - {{ userName }}</h4>
      <div class="actions">
        <button @click="savePermissions" class="btn btn-success" :disabled="loading">
          {{ loading ? 'Saving...' : 'Save Permissions' }}
        </button>
        <button @click="$emit('close')" class="btn btn-secondary">Close</button>
      </div>
    </div>

    <div class="branches-section">
      <h5>Select Branch:</h5>
      <select v-model="selectedBranch" @change="loadBranchPermissions" class="branch-select">
        <option value="">All Branches</option>
        <option v-for="branch in branches" :key="branch.BRANCH_NO" :value="branch.BRANCH_NO">
          {{ branch.BRANCH_NAME }} ({{ branch.BRANCH_NO }})
        </option>
      </select>
    </div>

    <div class="permissions-table">
      <table>
        <thead>
          <tr>
            <th>Page Name</th>
            <th>Description</th>
            <th>Select</th>
            <th>Insert</th>
            <th>Modify</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="page in pages" :key="page.PAGE_ID">
            <td>{{ page.PAGE_NAME }}</td>
            <td>{{ page.PAGE_DESCRIPTION }}</td>
            <td>
              <input
                type="checkbox"
                v-model="getPermission(page.PAGE_ID).IS_SEL"
                @change="updatePermission(page.PAGE_ID, 'IS_SEL', $event.target.checked)"
              />
            </td>
            <td>
              <input
                type="checkbox"
                v-model="getPermission(page.PAGE_ID).IS_INS"
                @change="updatePermission(page.PAGE_ID, 'IS_INS', $event.target.checked)"
              />
            </td>
            <td>
              <input
                type="checkbox"
                v-model="getPermission(page.PAGE_ID).IS_MOD"
                @change="updatePermission(page.PAGE_ID, 'IS_MOD', $event.target.checked)"
              />
            </td>
            <td>
              <input
                type="checkbox"
                v-model="getPermission(page.PAGE_ID).IS_DEL"
                @change="updatePermission(page.PAGE_ID, 'IS_DEL', $event.target.checked)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="permissions-summary">
      <h5>Current Permissions Summary</h5>
      <div v-if="existingPermissions.length === 0" class="no-permissions">
        No permissions set for this user.
      </div>
      <div v-else class="permissions-list">
        <div
          v-for="perm in existingPermissions"
          :key="`${perm.PAGE_ID}-${perm.BRANCH_NO}`"
          class="permission-item"
        >
          <strong>{{ perm.PAGE_NAME }}</strong> - Branch: {{ perm.BRANCH_NAME || 'All' }} -
          Permissions:
          <span v-if="perm.IS_SEL">Select</span>
          <span v-if="perm.IS_INS">, Insert</span>
          <span v-if="perm.IS_MOD">, Modify</span>
          <span v-if="perm.IS_DEL">, Delete</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'UserPermissions',
  props: {
    userId: {
      type: Number,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      pages: [],
      branches: [],
      existingPermissions: [],
      currentPermissions: {},
      selectedBranch: '',
      loading: false,
    }
  },
  async mounted() {
    await this.loadPermissionsData()
  },
  methods: {
    async loadPermissionsData() {
      try {
        const response = await axios.get(`/api/users/${this.userId}/permissions`)
        const data = response.data.data

        this.pages = data.pages
        this.branches = data.branches
        this.existingPermissions = data.permissions

        this.initializeCurrentPermissions()
      } catch (error) {
        console.error('Error loading permissions data:', error)
        alert('Failed to load permissions data')
      }
    },

    initializeCurrentPermissions() {
      // Initialize current permissions object
      this.currentPermissions = {}
      this.pages.forEach((page) => {
        this.currentPermissions[page.PAGE_ID] = {
          PAGE_ID: page.PAGE_ID,
          IS_SEL: false,
          IS_INS: false,
          IS_MOD: false,
          IS_DEL: false,
          BRANCH_NO: this.selectedBranch || null,
        }
      })

      // Populate with existing permissions for selected branch
      this.loadBranchPermissions()
    },

    loadBranchPermissions() {
      // Reset all permissions first
      this.pages.forEach((page) => {
        this.currentPermissions[page.PAGE_ID] = {
          PAGE_ID: page.PAGE_ID,
          IS_SEL: false,
          IS_INS: false,
          IS_MOD: false,
          IS_DEL: false,
          BRANCH_NO: this.selectedBranch || null,
        }
      })

      // Load permissions for selected branch
      const branchPermissions = this.existingPermissions.filter(
        (perm) => perm.BRANCH_NO == this.selectedBranch,
      )

      branchPermissions.forEach((perm) => {
        if (this.currentPermissions[perm.PAGE_ID]) {
          this.currentPermissions[perm.PAGE_ID] = {
            ...this.currentPermissions[perm.PAGE_ID],
            IS_SEL: !!perm.IS_SEL,
            IS_INS: !!perm.IS_INS,
            IS_MOD: !!perm.IS_MOD,
            IS_DEL: !!perm.IS_DEL,
          }
        }
      })
    },

    getPermission(pageId) {
      return (
        this.currentPermissions[pageId] || {
          IS_SEL: false,
          IS_INS: false,
          IS_MOD: false,
          IS_DEL: false,
        }
      )
    },

    updatePermission(pageId, permissionType, value) {
      if (!this.currentPermissions[pageId]) {
        this.currentPermissions[pageId] = {
          PAGE_ID: pageId,
          IS_SEL: false,
          IS_INS: false,
          IS_MOD: false,
          IS_DEL: false,
          BRANCH_NO: this.selectedBranch || null,
        }
      }

      this.currentPermissions[pageId][permissionType] = value
    },

    async savePermissions() {
      try {
        this.loading = true

        const permissionsToSave = Object.values(this.currentPermissions).filter(
          (perm) => perm.IS_SEL || perm.IS_INS || perm.IS_MOD || perm.IS_DEL,
        )

        await axios.post(`/api/users/${this.userId}/permissions`, {
          permissions: permissionsToSave,
        })

        alert('Permissions saved successfully!')
        this.$emit('saved')
      } catch (error) {
        console.error('Error saving permissions:', error)
        alert('Failed to save permissions')
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.permissions-container {
  padding: 0;
}

.permissions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ddd;
}

.actions {
  display: flex;
  gap: 10px;
}

.branches-section {
  margin-bottom: 20px;
}

.branch-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.permissions-table {
  margin-bottom: 30px;
}

.permissions-table table {
  width: 100%;
  border-collapse: collapse;
}

.permissions-table th,
.permissions-table td {
  padding: 12px;
  text-align: center;
  border: 1px solid #ddd;
}

.permissions-table th {
  background-color: #f8f9fa;
  font-weight: 600;
}

.permissions-summary {
  border-top: 2px solid #ddd;
  padding-top: 20px;
}

.no-permissions {
  color: #6c757d;
  font-style: italic;
}

.permissions-list {
  max-height: 200px;
  overflow-y: auto;
}

.permission-item {
  padding: 8px;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}

.btn-success {
  background-color: #28a745;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background-color: #218838;
}

.btn-success:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #545b62;
}
</style>
