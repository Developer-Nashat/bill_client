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
  BRANCH_NAME?: string
  READER_ROUTE_NO?: string
  IS_CLOSED?: number
  AREA_CODE?: number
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
  PAGE_ID: number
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
  BRANCH_NAME?: string
  CASHIER_NO?: number
  CASHIER_NAME?: string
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

export interface TafqeetOptions {
  currency?: string // اسم العملة (اختياري)
  feminine?: boolean // مؤنث (true) أو مذكر (false)
}

export interface ConversionOptions {
  currency?: {
    main?: string
    fractional?: string
  }
  language?: 'ar' | 'en'
  format?: 'full' | 'short'
}

export interface CurrencyConfig {
  main: {
    singular: string
    plural: string
    dual?: string
  }
  fractional: {
    singular: string
    plural: string
    dual?: string
  }
}

export interface ProcessPaymentRequest {
  payments: CustomerPayment[]
  branch_no: number
  connString?: string
}

export interface ProcessPaymentResponse {
  success: boolean
  message: string
  masterGroups: number
  totalPayments: number
  groups: Array<{
    mainGroupNo: number
    paymentCount: number
    totalAmount: number
    branchNo: number
    paymentDate: string
  }>
}

export interface PaymentGroup {
  mainGroupNo: number
  paymentCount: number
  totalAmount: number
  branchNo: number
  paymentDate: string
}

export interface PaymentSearchParams {
  branch_no: number
  start_date?: string
  end_date?: string
  contract_no?: number
  cashier_no?: number
  connString?: any
}

export interface MasterDailyPayments {
  MAIN_GROUP_NO: number
  SUM_CONTRACT_NO: number | null
  SUM_AMOUNT: number | null
  SUM_TRANSACTIONS: number | null
  CASHIER_NO: number | null
  PAYMENT_DATE: string | null
  VALIDATED: number | null
  USER_ADD: number | null
  BRANCH_NO: number
}

export interface DailyPayments {
  MAIN_GROUP_NO: number
  CONTRACT_NO: number
  PAY_DATE: string | null
  CASHIER_NO: number | null
  SEQ_NO: number | null
  NOT_NORMAL: number | null
  AMOUNT: number | null
  BRANCH_NO: number
}

export interface Page {
  ID: number
  NAME: string
  TYPE_ID: number
}

export interface AuthenticatedUser extends User {
  permissions?: UserPermission[]
  pages?: Page[]
}
