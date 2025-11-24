import type { TafqeetOptions } from '@/types/types'

export function tafqeet(input: number | string, options: TafqeetOptions = {}): string {
  let number = Number(input)
  if (isNaN(number)) return ''

  const { currency = '', feminine = false } = options

  const ones = feminine
    ? ['صفر', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع']
    : ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة']

  const tens = [
    '',
    '',
    'عشرة',
    'عشرون',
    'ثلاثون',
    'أربعون',
    'خمسون',
    'ستون',
    'سبعون',
    'ثمانون',
    'تسعون',
  ]
  const teens = [
    'عشرة',
    'أحد عشر',
    'اثنا عشر',
    'ثلاثة عشر',
    'أربعة عشر',
    'خمسة عشر',
    'ستة عشر',
    'سبعة عشر',
    'ثمانية عشر',
    'تسعة عشر',
  ]

  function convertHundreds(num: number): string {
    let result = ''
    if (num >= 100) {
      const h = Math.floor(num / 100)
      if (h === 1) result += 'مائة'
      else if (h === 2) result += 'مائتان'
      else if (h < 10) result += ones[h] + ' مائة'
      num %= 100
      if (num) result += ' و '
    }
    if (num >= 20) {
      const t = Math.floor(num / 10)
      result += tens[t]
      const o = num % 10
      if (o) result += ' و ' + ones[o]
    } else if (num >= 10) {
      result += teens[num - 10]
    } else if (num > 0) {
      result += ones[num]
    }
    return result
  }

  const scales = [
    { value: 1e12, name: 'تريليون' },
    { value: 1e9, name: 'مليار' },
    { value: 1e6, name: 'مليون' },
    { value: 1e3, name: 'ألف' },
    { value: 1, name: '' },
  ]

  function convertNumber(num: number): string {
    if (num === 0) return ones[0]
    let remaining = num
    let parts: string[] = []

    for (let i = 0; i < scales.length; i++) {
      const scale = scales[i]
      if (remaining >= scale.value) {
        const count = Math.floor(remaining / scale.value)
        remaining %= scale.value

        let part = convertHundreds(count)
        if (scale.name) {
          if (count > 2) part += ' ' + scale.name + 'ات'
          else if (count === 2) part = scale.name + 'ان'
          else part += ' ' + scale.name
        }
        parts.push(part)
      }
    }
    return parts.join(' و ')
  }

  const [integerPart, decimalPart] = number.toString().split('.')
  let text = convertNumber(parseInt(integerPart, 10))

  if (decimalPart && parseInt(decimalPart, 10) !== 0) {
    const decimalNumber = parseInt(decimalPart, 10)
    text += ' فاصلة ' + convertNumber(decimalNumber)
  }

  if (currency) {
    text += ' ' + currency
  }

  return text
}
