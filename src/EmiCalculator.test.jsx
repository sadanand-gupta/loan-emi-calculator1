import { fireEvent, render, screen } from '@testing-library/react';
import EmiCalculator from './EmiCalculator.jsx';

const set = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const valueOf = (label) => screen.queryByText(label)?.nextSibling.textContent;

beforeEach(() => {
  render(<EmiCalculator />);
});

it('shows the EMI and total interest, and updates as inputs change', () => {
  expect(valueOf('Monthly EMI')).toBe('₹10,624');
  expect(valueOf('Total interest')).toBe('₹1,37,411');

  set('Loan amount', '297500');
  set('Interest rate', '9.25');
  expect(valueOf('Monthly EMI')).toBe('₹6,212');
  expect(valueOf('Total interest')).toBe('₹75,206');
  expect(screen.getByText('Loan amount', { selector: 'dt' }).nextSibling.textContent).toBe('₹2,97,500');
  expect(valueOf('Total to repay')).toBe('₹3,72,706');

  set('Tenure, years', '0');
  set('Tenure, months', '1');
  set('Interest rate', '0');
  expect(valueOf('Monthly EMI')).toBe('₹2,97,500');
  expect(valueOf('Total interest')).toBe('₹0');
});

it('hides the result at once when an input is invalid, and shows the error on blur', () => {
  const amount = screen.getByLabelText('Loan amount');
  fireEvent.change(amount, { target: { value: '5' } });
  expect(valueOf('Monthly EMI')).toBeUndefined();
  expect(screen.queryByText(/Enter an amount from/)).toBeNull();

  fireEvent.blur(amount);
  const error = screen.getByText('Enter an amount from ₹1,000 to ₹10,00,00,000.');
  expect(amount.getAttribute('aria-invalid')).toBe('true');
  expect(amount.getAttribute('aria-describedby')).toBe(error.id);
});

it('rejects a zero tenure', () => {
  set('Tenure, years', '0');
  expect(screen.getByText('Choose a tenure of at least 1 month.')).toBeTruthy();
  expect(valueOf('Monthly EMI')).toBeUndefined();
});

it.each(['Loan amount', 'Interest rate'])('does not let text into %s', (label) => {
  const input = screen.getByLabelText(label);
  const before = input.value;
  fireEvent.change(input, { target: { value: `${before}abc` } });
  expect(input.value).toBe(before);
  expect(valueOf('Monthly EMI')).toBe('₹10,624');
});
