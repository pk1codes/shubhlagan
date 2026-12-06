import type { AnnualIncomeOption } from '../types';

export interface HeightOption {
  value: string;
  cm: number;
  label: string;
}

export const HEIGHT_OPTIONS: HeightOption[] = (() => {
  const list: HeightOption[] = [];
  for (let inches = 54; inches <= 80; inches++) {
    const feet = Math.floor(inches / 12);
    const rem = inches % 12;
    const value = `${feet}'${rem}"`;
    const cm = Math.round(inches * 2.54);
    list.push({ value, cm, label: `${value} (${cm} cm)` });
  }
  return list;
})();

export function normalizeHeightOption(raw: string | undefined | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return "5'6\"";
  const match = trimmed.match(/^(\d)\s*(?:'|ft|feet)\s*(\d{1,2})?/i);
  if (match) {
    const ft = Number(match[1]);
    const inc = match[2] ? Math.min(11, Math.max(0, Number(match[2]))) : 0;
    const candidate = `${ft}'${inc}"`;
    if (HEIGHT_OPTIONS.some((o) => o.value === candidate)) {
      return candidate;
    }
  }
  return trimmed;
}

export const SALARY_STEPS_5L: AnnualIncomeOption[] = [
  'Under ₹5 LPA',
  '₹5–10 LPA',
  '₹10–15 LPA',
  '₹15–20 LPA',
  '₹20–25 LPA',
  '₹25–30 LPA',
  '₹30–35 LPA',
  '₹35–40 LPA',
  '₹40–45 LPA',
  '₹45–50 LPA',
  '₹50–55 LPA',
  '₹55–60 LPA',
  '₹60–65 LPA',
  '₹65–70 LPA',
  '₹70–75 LPA',
  '₹75–80 LPA',
  '₹80–85 LPA',
  '₹85–90 LPA',
  '₹90–95 LPA',
  '₹95–100 LPA',
  '₹1 Cr+',
];

export const ALL_VALID_INCOMES: AnnualIncomeOption[] = [
  'Prefer not to say',
  'Homemaker / Studying',
  ...SALARY_STEPS_5L,
  '₹10–20 LPA',
  '₹20–35 LPA',
  '₹35–50 LPA',
  '₹50 LPA+',
];

export function snapLegacyIncomeToStepIndex(income: AnnualIncomeOption): number {
  const exactIdx = SALARY_STEPS_5L.indexOf(income);
  if (exactIdx >= 0) return exactIdx;
  switch (income) {
    case '₹10–20 LPA':
      return SALARY_STEPS_5L.indexOf('₹15–20 LPA');
    case '₹20–35 LPA':
      return SALARY_STEPS_5L.indexOf('₹25–30 LPA');
    case '₹35–50 LPA':
      return SALARY_STEPS_5L.indexOf('₹40–45 LPA');
    case '₹50 LPA+':
      return SALARY_STEPS_5L.indexOf('₹50–55 LPA');
    default:
      return -1;
  }
}

export function stepSalary5L(current: AnnualIncomeOption, delta: -1 | 1): AnnualIncomeOption {
  const idx = snapLegacyIncomeToStepIndex(current);
  if (idx === -1) {
    // Stepping from Prefer not to say or Homemaker / Studying lands cleanly in a realistic starting salary
    return delta > 0 ? '₹5–10 LPA' : 'Under ₹5 LPA';
  }
  const nextIdx = Math.min(SALARY_STEPS_5L.length - 1, Math.max(0, idx + delta));
  return SALARY_STEPS_5L[nextIdx];
}

export interface CountryDialOption {
  code: string;
  country: string;
  optionLabel: string;
  placeholder: string;
}

export const COUNTRY_DIAL_CODES: CountryDialOption[] = [
  { code: '+91', country: 'India', optionLabel: 'India (+91)', placeholder: '98765 43210' },
  { code: '+1', country: 'USA / Canada', optionLabel: 'USA / Canada (+1)', placeholder: '415 555 0199' },
  { code: '+44', country: 'UK', optionLabel: 'UK (+44)', placeholder: '7700 900123' },
  { code: '+971', country: 'UAE', optionLabel: 'UAE (+971)', placeholder: '50 123 4567' },
  { code: '+65', country: 'Singapore', optionLabel: 'Singapore (+65)', placeholder: '9123 4567' },
  { code: '+61', country: 'Australia', optionLabel: 'Australia (+61)', placeholder: '412 345 678' },
  { code: '+49', country: 'Germany', optionLabel: 'Germany (+49)', placeholder: '1512 3456789' },
  { code: '+966', country: 'Saudi Arabia', optionLabel: 'Saudi Arabia (+966)', placeholder: '50 123 4567' },
  { code: '+974', country: 'Qatar', optionLabel: 'Qatar (+974)', placeholder: '5512 3456' },
  { code: '+64', country: 'New Zealand', optionLabel: 'New Zealand (+64)', placeholder: '21 123 4567' },
  { code: '+60', country: 'Malaysia', optionLabel: 'Malaysia (+60)', placeholder: '12 345 6789' },
  { code: '+977', country: 'Nepal', optionLabel: 'Nepal (+977)', placeholder: '9841 234567' },
];

const DIAL_PREFIXES_LONGEST_FIRST = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.code.length - a.code.length
);

export function splitPhoneWithCountryCode(rawPhone: string | undefined | null): {
  dialCode: string;
  localNumber: string;
} {
  const cleaned = (rawPhone || '').replace(/[\s()-]/g, '').trim();
  if (!cleaned) {
    return { dialCode: '+91', localNumber: '' };
  }
  const withPlus = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
  for (const item of DIAL_PREFIXES_LONGEST_FIRST) {
    if (withPlus.startsWith(item.code) && withPlus.length > item.code.length + 4) {
      return {
        dialCode: item.code,
        localNumber: withPlus.slice(item.code.length),
      };
    }
  }
  // Plain 10-digit Indian mobile number without prefix
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return { dialCode: '+91', localNumber: cleaned };
  }
  return { dialCode: '+91', localNumber: cleaned.replace(/^\+/, '') };
}

export function cleanLocalPhoneInput(rawLocal: string, dialCode: string): string {
  let digits = rawLocal.replace(/[^0-9+]/g, '');
  if (digits.startsWith(dialCode)) {
    digits = digits.slice(dialCode.length);
  }
  digits = digits.replace(/\+/g, '').replace(/^0+/, '');
  if (dialCode === '+91' && digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 15);
}

export function assembleE164Phone(dialCode: string, localInput: string): string {
  const digits = cleanLocalPhoneInput(localInput, dialCode);
  if (!digits) return '';
  return `${dialCode}${digits}`;
}
