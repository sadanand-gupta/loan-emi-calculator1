import { calculateEmi, cleanInput, validators } from './emi.js';

describe('calculateEmi', () => {
  it.each([
    // RBI circular RBI/2024-25/18, Annex B: ₹20,000 at 15% for 24 months.
    [20000, 15, 24, 969.73, 3274],
    // A live car-loan calculator.
    [297500, 9.25, 60, 6211.77, 75206],
    [500000, 10, 60, 10623.52, 137411],
  ])('%d at %d%% for %d months', (principal, rate, months, emi, interest) => {
    const result = calculateEmi(principal, rate, months);
    expect(result.emi).toBeCloseTo(emi, 1);
    expect(Math.round(result.totalInterest)).toBe(interest);
  });

  it('splits the amount evenly at 0%', () => {
    expect(calculateEmi(12000, 0, 12)).toEqual({ emi: 1000, totalInterest: 0 });
  });

  it.each([
    [1000, 0.001, 360],
    [1000, 12, 1],
    [100000000, 36, 360],
  ])('pays the loan off exactly: %d at %d%% for %d months', (principal, rate, months) => {
    const { emi } = calculateEmi(principal, rate, months);
    let balance = principal;
    for (let i = 0; i < months; i++) balance += (balance * rate) / 1200 - emi;
    // Float error grows with the loan's own compounding, so the tolerance does too.
    expect(Math.abs(balance)).toBeLessThan(principal * (1 + rate / 1200) ** months * 1e-9);
  });
});

describe('validators', () => {
  it.each([
    ['amount', '5,00,000', 500000],
    ['amount', '1000', 1000],
    ['amount', '100000000', 100000000],
    ['rate', '0', 0],
    ['rate', ' 8.375 ', 8.375],
    ['rate', '36', 36],
  ])('%s accepts "%s"', (field, text, value) => {
    expect(validators[field](text)).toEqual({ value });
  });

  it.each([
    ['amount', ''],
    ['amount', ','],
    ['amount', '999'],
    ['amount', '100000001'],
    ['amount', '-50000'],
    ['amount', '1e6'],
    ['rate', '   '],
    ['rate', '.'],
    ['rate', '-1'],
    ['rate', '36.001'],
    ['rate', 'ten'],
  ])('%s rejects "%s"', (field, text) => {
    expect(validators[field](text).error).toBeTruthy();
  });

  it('keeps the tenure between 1 month and 30 years', () => {
    expect(validators.tenure(0, 0).error).toBeTruthy();
    expect(validators.tenure(0, 1)).toEqual({ value: 1 });
    expect(validators.tenure(30, 0)).toEqual({ value: 360 });
    expect(validators.tenure(30, 1).error).toBeTruthy();
  });
});

describe('cleanInput', () => {
  it.each([
    ['amount', '₹ 5,00,000', '5,00,000'],
    ['amount', '', ''],
    ['rate', '8.', '8.'],
    ['rate', '8.5%', '8.5'],
  ])('%s allows "%s"', (field, text, expected) => {
    expect(cleanInput(field, text)).toBe(expected);
  });

  it.each([
    ['amount', '500a'],
    ['amount', '1e6'],
    ['amount', '-5000'],
    ['amount', '5000.5'],
    ['rate', '1.2.3'],
    ['rate', '8.1234'],
    ['rate', 'ten'],
  ])('%s refuses "%s"', (field, text) => {
    expect(cleanInput(field, text)).toBeNull();
  });
});
