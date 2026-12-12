export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 36 },
  maxYears: 30,
};

const WHOLE = /^\d+$/;
const DECIMAL = /^(\d+\.?\d{0,3}|\.\d{1,3})$/;

// What each field may contain while typing. Looser than the validators, so that
// half-typed values such as "8." are allowed.
const TYPABLE = {
  amount: /^[\d,]*$/,
  rate: /^\d*\.?\d{0,3}$/,
};

// Returns the text to put in the field, or null if the edit must be refused.
// Spaces, ₹ and % are dropped so that a pasted "₹ 5,00,000" or "8.5%" works. Anything else
// is refused rather than stripped, because stripping would turn "1e6" into 16.
export function cleanInput(field, text) {
  const clean = text.replace(/[\s₹%]/g, '');
  return TYPABLE[field].test(clean) ? clean : null;
}

export const formatNumber = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

// Each validator takes the raw input and returns { value } or { error }.
export const validators = {
  amount(text) {
    const { min, max } = LIMITS.amount;
    const clean = text.replace(/,/g, '').trim();
    if (clean === '') return { error: 'Enter the loan amount.' };
    if (!WHOLE.test(clean)) return { error: 'Use whole rupees, digits only.' };
    const value = Number(clean);
    if (value < min || value > max) {
      return { error: `Enter an amount from ₹${formatNumber(min)} to ₹${formatNumber(max)}.` };
    }
    return { value };
  },

  rate(text) {
    const { min, max } = LIMITS.rate;
    const clean = text.trim();
    if (clean === '') return { error: 'Enter the interest rate.' };
    if (!DECIMAL.test(clean)) return { error: 'Use a number with up to 3 decimals, such as 8.5.' };
    const value = Number(clean);
    if (value < min || value > max) return { error: `Enter a rate from ${min}% to ${max}%.` };
    return { value };
  },

  // The value is the tenure in months.
  tenure(years, months) {
    const value = years * 12 + months;
    if (value < 1) return { error: 'Choose a tenure of at least 1 month.' };
    if (value > LIMITS.maxYears * 12) return { error: `The longest tenure is ${LIMITS.maxYears} years.` };
    return { value };
  },
};

// Reducing-balance EMI: P * r * (1 + r)^n / ((1 + r)^n - 1), with r the monthly rate.
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 1200;
  if (r === 0) return { emi: principal / months, totalInterest: 0 };
  const growth = (1 + r) ** months;
  const emi = (principal * r * growth) / (growth - 1);
  return { emi, totalInterest: emi * months - principal };
}
