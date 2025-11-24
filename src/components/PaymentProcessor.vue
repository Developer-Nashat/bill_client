<script setup lang="ts">
import { usePaymentProcessor } from '@/composables/usePaymentProcessor'

const {
  payments,
  branchNo,
  connString,
  processing,
  result,
  error,
  totalAmount,
  paymentCount,
  canProcess,
  processPayments,
  reset,
  addSampleData,
  uploadPaymentsFile,
} = usePaymentProcessor()

const getPaymentStatus = (payment: any) => {
  if (payment.ISPAID === 0) return 'unpaid'
  if (payment.ISPARTIAL === 1) return 'partial'
  return 'paid'
}

const downloadResults = () => {
  if (!result.value) return

  const dataStr = JSON.stringify(result.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(dataBlob)
  link.download = `payment-results-${new Date().toISOString().split('T')[0]}.json`
  link.click()
}
</script>
<template>
  <div class="payment-processor">
    <div class="header">
      <h1>Daily Payment Processor</h1>
      <p>Process customer payments into master-detail groups (25 payments per group)</p>
    </div>

    <!-- Configuration Section -->
    <div class="config-section card">
      <h2>Configuration</h2>
      <div class="config-grid">
        <div class="form-group">
          <label for="branchNo">Branch Number *</label>
          <input
            id="branchNo"
            v-model.number="branchNo"
            type="number"
            min="1"
            class="form-control"
            :disabled="processing"
          />
        </div>
        <div class="form-group">
          <label for="connString">Connection String</label>
          <input
            id="connString"
            v-model="connString"
            type="text"
            class="form-control"
            :disabled="processing"
            placeholder="Optional database connection string"
          />
        </div>
      </div>
    </div>

    <!-- Payments Input Section -->
    <div class="payments-section card">
      <h2>Payments Data</h2>

      <div class="payment-actions">
        <button @click="addSampleData" class="btn btn-secondary" :disabled="processing">
          Load Sample Data (78 payments)
        </button>

        <div class="file-upload">
          <input
            type="file"
            id="paymentFile"
            accept=".json"
            @change="uploadPaymentsFile"
            :disabled="processing"
            class="file-input"
          />
          <label for="paymentFile" class="btn btn-outline"> Upload JSON File </label>
        </div>

        <button @click="reset" class="btn btn-outline" :disabled="processing">Clear All</button>
      </div>

      <!-- Payment Summary -->
      <div v-if="paymentCount > 0" class="payment-summary">
        <div class="summary-grid">
          <div class="summary-item">
            <span class="label">Total Payments:</span>
            <span class="value">{{ paymentCount }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Total Amount:</span>
            <span class="value">${{ totalAmount.toLocaleString() }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Estimated Groups:</span>
            <span class="value">{{ Math.ceil(paymentCount / 25) }}</span>
          </div>
        </div>
      </div>

      <!-- Payments Table Preview -->
      <div v-if="paymentCount > 0" class="payments-preview">
        <h3>Payments Preview (First 10)</h3>
        <div class="table-container">
          <table class="payments-table">
            <thead>
              <tr>
                <th>Contract No</th>
                <th>Amount</th>
                <th>Cashier</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="payment in payments.slice(0, 10)" :key="payment.CONTRACT_NO">
                <td>{{ payment.CONTRACT_NO }}</td>
                <td>${{ payment.PAYMENT_AMOUNT?.toLocaleString() }}</td>
                <td>{{ payment.CASHIER_NO || 'N/A' }}</td>
                <td>{{ payment.PAYMENT_DATE }}</td>
                <td>
                  <span :class="['status-badge', getPaymentStatus(payment)]">
                    {{ getPaymentStatus(payment) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="paymentCount > 10" class="preview-note">
          ... and {{ paymentCount - 10 }} more payments
        </p>
      </div>
    </div>

    <!-- Process Button -->
    <div class="process-section">
      <button
        @click="processPayments"
        :disabled="!canProcess"
        :class="['btn btn-primary process-btn', { loading: processing }]"
      >
        <span v-if="processing">Processing...</span>
        <span v-else>Process Payments ({{ Math.ceil(paymentCount / 25) }} Groups)</span>
      </button>
    </div>

    <!-- Error Display -->
    <div v-if="error" class="error-message card">
      <h3>Error</h3>
      <p>{{ error }}</p>
    </div>

    <!-- Results Section -->
    <div v-if="result && result.success" class="results-section card">
      <h2>Processing Results</h2>

      <div class="success-summary">
        <div class="success-item">
          <span class="label">Master Groups Created:</span>
          <span class="value success">{{ result.masterGroups }}</span>
        </div>
        <div class="success-item">
          <span class="label">Total Payments Processed:</span>
          <span class="value success">{{ result.totalPayments }}</span>
        </div>
      </div>

      <!-- Master Groups Details -->
      <div class="groups-section">
        <h3>Master Groups Details</h3>
        <div class="groups-grid">
          <div v-for="group in result.groups" :key="group.mainGroupNo" class="group-card">
            <div class="group-header">
              <h4>Group {{ group.mainGroupNo }}</h4>
              <span class="payment-count">{{ group.paymentCount }} payments</span>
            </div>
            <div class="group-details">
              <div class="detail-item">
                <span class="label">Total Amount:</span>
                <span class="value">${{ group.totalAmount.toLocaleString() }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Branch:</span>
                <span class="value">{{ group.branchNo }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Date:</span>
                <span class="value">{{ group.paymentDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="result-actions">
        <button @click="reset" class="btn btn-outline">Process New Payments</button>
        <button @click="downloadResults" class="btn btn-secondary">Download Results</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.payment-processor {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  color: #2c3e50;
  margin-bottom: 8px;
}

.header p {
  color: #7f8c8d;
  font-size: 1.1em;
}

.card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border: 1px solid #e1e5e9;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 8px;
  color: #2c3e50;
}

.form-control {
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #3498db;
}

.payment-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #7f8c8d;
}

.btn-outline {
  background: transparent;
  color: #3498db;
  border: 1px solid #3498db;
}

.btn-outline:hover:not(:disabled) {
  background: #3498db;
  color: white;
}

.file-input {
  display: none;
}

.payment-summary {
  margin: 20px 0;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.summary-item .label {
  font-weight: 500;
  color: #2c3e50;
}

.summary-item .value {
  font-weight: 600;
  color: #27ae60;
}

.payments-preview {
  margin-top: 20px;
}

.table-container {
  overflow-x: auto;
}

.payments-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 12px;
}

.payments-table th,
.payments-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e1e5e9;
}

.payments-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.paid {
  background: #d4edda;
  color: #155724;
}

.status-badge.partial {
  background: #fff3cd;
  color: #856404;
}

.status-badge.unpaid {
  background: #f8d7da;
  color: #721c24;
}

.preview-note {
  text-align: center;
  color: #7f8c8d;
  font-style: italic;
  margin-top: 8px;
}

.process-section {
  text-align: center;
  margin: 30px 0;
}

.process-btn {
  padding: 12px 30px;
  font-size: 16px;
  min-width: 200px;
}

.process-btn.loading {
  opacity: 0.8;
  cursor: wait;
}

.error-message {
  background: #f8d7da;
  border-color: #f5c6cb;
  color: #721c24;
}

.success-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.success-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #d4edda;
  border-radius: 4px;
  border: 1px solid #c3e6cb;
}

.success-item .value.success {
  color: #155724;
  font-weight: 700;
}

.groups-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.group-card {
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  padding: 16px;
  background: #f8f9fa;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e1e5e9;
}

.group-header h4 {
  margin: 0;
  color: #2c3e50;
}

.payment-count {
  background: #3498db;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.group-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
}

.detail-item .label {
  color: #7f8c8d;
}

.detail-item .value {
  font-weight: 500;
  color: #2c3e50;
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 24px;
}

@media (max-width: 768px) {
  .payment-processor {
    padding: 10px;
  }

  .config-grid {
    grid-template-columns: 1fr;
  }

  .payment-actions {
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .groups-grid {
    grid-template-columns: 1fr;
  }

  .result-actions {
    flex-direction: column;
  }
}
</style>
