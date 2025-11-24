import { ArabicNumberConverter } from './converter'
import { CURRENCIES } from './constants'
import type { ConversionOptions } from '@/types/types'

/**
 * الدالة الرئيسية لتحويل الأرقام إلى كلمات عربية
 */
export function convertToArabicWords(number: number, options: ConversionOptions = {}): string {
  const converter = new ArabicNumberConverter(options)
  return converter.convert(number)
}

/**
 * تحويل المبلغ مع العملة
 */
export function convertWithCurrency(
  number: number,
  currencyCode: string = 'YER',
  options: ConversionOptions = {},
): string {
  const converter = new ArabicNumberConverter(options)
  return converter.convertWithCurrency(number, currencyCode)
}

/**
 * الحصول على قائمة العملات المدعومة
 */
export function getSupportedCurrencies(): string[] {
  return Object.keys(CURRENCIES)
}

/**
 * إضافة عملة جديدة
 */
export function addCurrency(code: string, currencyConfig: any): void {
  CURRENCIES[code] = currencyConfig
}

export default ArabicNumberConverter
export { ArabicNumberConverter, CURRENCIES }
export type { ConversionOptions }
