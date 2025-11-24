export const ARABIC_NUMBERS = {
  units: [
    '',
    'واحد',
    'اثنان',
    'ثلاثة',
    'أربعة',
    'خمسة',
    'ستة',
    'سبعة',
    'ثمانية',
    'تسعة',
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
  ],

  tens: ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'],

  hundreds: [
    '',
    'مائة',
    'مئتان',
    'ثلاثمائة',
    'أربعمائة',
    'خمسمائة',
    'ستمائة',
    'سبعمائة',
    'ثمانمائة',
    'تسعمائة',
  ],

  scales: ['', 'ألف', 'مليون', 'مليار', 'تريليون', 'كوادريليون'],

  scalesPlural: ['', 'آلاف', 'ملايين', 'مليارات', 'تريليونات', 'كوادريليونات'],
}

export const CURRENCIES: { [key: string]: any } = {
  YER: {
    main: { singular: 'ريال', plural: 'ريالات', dual: 'ريالان' },
    fractional: { singular: 'فلس', plural: 'فلسات', dual: 'فلسان' },
  },
  SAR: {
    main: { singular: 'ريال', plural: 'ريالات', dual: 'ريالان' },
    fractional: { singular: 'هللة', plural: 'هللات', dual: 'هللتان' },
  },
  EGP: {
    main: { singular: 'جنيه', plural: 'جنيهات', dual: 'جنيهان' },
    fractional: { singular: 'قرش', plural: 'قروش', dual: 'قرشان' },
  },
  AED: {
    main: { singular: 'درهم', plural: 'دراهم', dual: 'درهمان' },
    fractional: { singular: 'فلس', plural: 'فلوس', dual: 'فلسان' },
  },
  USD: {
    main: { singular: 'دولار', plural: 'دولارات', dual: 'دولاران' },
    fractional: { singular: 'سنت', plural: 'سنتات', dual: 'سنتان' },
  },
}
