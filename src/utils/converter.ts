import type { ConversionOptions, CurrencyConfig } from '@/types/types'
import { ARABIC_NUMBERS, CURRENCIES } from './constants'

export class ArabicNumberConverter {
  private options: Required<ConversionOptions>

  constructor(options: ConversionOptions = {}) {
    this.options = {
      currency: options.currency || { main: 'ريال', fractional: 'هللة' },
      language: options.language || 'ar',
      format: options.format || 'full',
      ...options,
    }
  }

  /**
   * تحويل الرقم إلى كلمات عربية
   */
  public convert(number: number): string {
    if (!this.isValidNumber(number)) {
      throw new Error('الرقم غير صالح')
    }

    if (number === 0) return 'صفر'

    const integerPart = Math.floor(number)
    const fractionalPart = Math.round((number - integerPart) * 100)

    let result = this.convertInteger(integerPart)

    if (fractionalPart > 0) {
      result += ' و' + this.convertInteger(fractionalPart)
    }

    return result.trim()
  }

  /**
   * تحويل المبلغ مع العملة
   */
  public convertWithCurrency(number: number, currencyCode: string = 'SAR'): string {
    const amount = this.convert(number)
    const currency = CURRENCIES[currencyCode] || CURRENCIES.SAR

    const integerPart = Math.floor(number)
    const fractionalPart = Math.round((number - integerPart) * 100)

    let mainPart = this.getCurrencyText(integerPart, currency.main)
    let fractionalText = ''

    if (fractionalPart > 0) {
      fractionalText = this.getCurrencyText(fractionalPart, currency.fractional)
      return `${amount} ${mainPart} و ${fractionalText}`
    }

    return `${amount} ${mainPart}`
  }

  private isValidNumber(num: number): boolean {
    return !isNaN(num) && isFinite(num) && num >= 0 && num <= 999999999999999
  }

  private convertInteger(num: number): string {
    if (num === 0) return ''

    if (num < 20) {
      return ARABIC_NUMBERS.units[num]
    }

    if (num < 100) {
      const units = num % 10
      const tens = Math.floor(num / 10)

      if (units === 0) {
        return ARABIC_NUMBERS.tens[tens]
      }
      return `${ARABIC_NUMBERS.units[units]} و${ARABIC_NUMBERS.tens[tens]}`
    }

    if (num < 1000) {
      const hundreds = Math.floor(num / 100)
      const remainder = num % 100

      if (remainder === 0) {
        return ARABIC_NUMBERS.hundreds[hundreds]
      }
      return `${ARABIC_NUMBERS.hundreds[hundreds]} و${this.convertInteger(remainder)}`
    }

    // التعامل مع الأعداد الكبيرة (آلاف، ملايين، إلخ)
    return this.convertLargeNumber(num)
  }

  private convertLargeNumber(num: number): string {
    let result = ''
    let scaleIndex = 0

    while (num > 0) {
      const chunk = num % 1000

      if (chunk !== 0) {
        let chunkText = this.convertInteger(chunk)

        if (scaleIndex > 0) {
          const scaleText = this.getScaleText(chunk, scaleIndex)
          chunkText += ' ' + scaleText
        }

        result = result ? chunkText + ' و ' + result : chunkText
      }

      num = Math.floor(num / 1000)
      scaleIndex++
    }

    return result
  }

  private getScaleText(number: number, scaleIndex: number): string {
    if (number === 1) {
      return ARABIC_NUMBERS.scales[scaleIndex]
    } else if (number === 2) {
      // معالجة حالة المثنى
      return scaleIndex === 1 ? 'ألفان' : ARABIC_NUMBERS.scales[scaleIndex] + 'ان'
    } else if (number > 2 && number < 11) {
      return ARABIC_NUMBERS.scalesPlural[scaleIndex]
    } else {
      return ARABIC_NUMBERS.scales[scaleIndex]
    }
  }

  private getCurrencyText(amount: number, currency: any): string {
    if (amount === 1) {
      return currency.singular
    } else if (amount === 2) {
      return currency.dual || currency.plural
    } else if (amount > 2 && amount < 11) {
      return currency.plural
    } else {
      return currency.singular
    }
  }
}
