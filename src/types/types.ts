export interface Branch {
  BRANCH_NO: number
  BRANCH_NAME: string
  USER_NAME?: string
  PASSWORD?: string
  CONN_STRING?: string
}

export interface Customer {
  id: number
  name: string
  contract_no: number
  branch_no: number
  address?: string
  phone?: string
  cashier_no?: number
}

export interface CustomerPayment {
  CUSTOMER_PAYMENT_ID: String
  CONTRACT_NO: number
  CUSTOMER_NAME?: string
  PAYMENT_DATE: string
  PAYMENT_AMOUNT?: number | null
  CURRENT_DUE?: number | null
  CUR_EXTRA_AMT4?: number | null
  TARRIFF_NO?: number | null
  TYPE_NAME?: string | null
  SEQ_NO?: number | null
  CASHIER_NO?: number | null
  ISPAID?: number | null
  ISPARTIAL?: number | null
  BRANCH_NO: number
  ADDRESS?: string
  IS_CLOSED?: number
}

export interface Period {
  PERIOD_NO: number
  P_YEAR?: number
  P_MONTH?: number
  NO_MONTH_CALC?: number
  ACTIVE?: number
  CLOSED?: number
  TO_MONTH?: number
  CLEAN_PER?: number
  BRANCH_NO?: number
}

export interface Tariff {
  TARIFF_CODE: string
  TARIFF_NAME: string
  TARIFF_NO: number
  TARIFF_OLD_NAME: string | null // Assuming this can be null if not specified
}

export interface User {
  USER_ID: number
  USER_NAME: string
  USER_PASSWORD: string
  FULL_NAME?: string
  IS_ACTIVE?: number
  BRANCH_NO: number
  CASHIER_NO?: number
  ACTIVE_BRANCH?: number
}

export interface Cashier {
  CASHIER_NO: number
  CASHIER_NAME: string
  ADDRESS: string
  BRANCH_NO: number
  BRANCH_NAME?: string
}

export interface Form {
  FORM_ID: number
  FORM_NAME: string
  FORM_TYPE: number
}

export interface UserPermission {
  USER_ID: number
  BRANCH_NO: number
  FORM_ID: number
  IS_SEL?: number
  IS_INS?: number
  IS_MOD?: number
  IS_DEL?: number
}

export interface User {
  USER_ID: number
  USER_NAME: string
  USER_PASSWORD: string
  FULL_NAME?: string
  IS_ACTIVE?: number
  BRANCH_NO: number
  CASHIER_NO?: number
  ACTIVE_BRANCH?: number
}

export interface PartialPayment {
  PARTIAL_PAYMENT_ID: number
  CONTRACT_NO: number
  PARTIAL_PAYMENT_DATE: Date
  PARTIAL_AMOUNT: number
  ISPAID?: number | null
  CASHIER_NO?: number | null
  BRANCH_NO: number
}

export interface ExportRequest {
  branch_no: string
  format?: 'excel' | 'csv'
  columns?: string[]
  filters?: Record<string, any>
}

export interface ExportResponse {
  success: boolean
  message?: string
  filePath?: string
}
