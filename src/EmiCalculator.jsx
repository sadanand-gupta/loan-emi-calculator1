import { useId, useState } from 'react';
import { calculateEmi, cleanInput, formatNumber, LIMITS, validators } from './emi.js';
import './EmiCalculator.css';

const upTo = (last) => Array.from({ length: last + 1 }, (_, i) => i);

// `check` is the validator's answer for `value`: { value } or { error }.
function NumberField({ field, label, unit, value, check, onChange }) {
  const id = useId();
  // The error stays hidden while typing, so a half-typed value isn't flagged.
  const [typing, setTyping] = useState(false);
  const error = typing ? null : check.error;
  const isMoney = unit === '₹';

  function handleChange(el) {
    const next = cleanInput(field, el.value);
    if (next === null || next === value) {
      // Refused: put the old text back and keep the cursor where it was.
      const caret = Math.max(0, el.selectionStart - (el.value.length - value.length));
      el.value = value;
      el.setSelectionRange(caret, caret);
      return;
    }
    setTyping(true);
    onChange(next);
  }

  function handleBlur() {
    setTyping(false);
    if (isMoney && !check.error) onChange(formatNumber(check.value));
  }

  return (
    <div className="emi-field">
      <label htmlFor={id}>{label}</label>
      <div className="emi-box" data-invalid={Boolean(error)}>
        {isMoney && <span aria-hidden="true">₹</span>}
        <input
          id={id}
          type="text"
          inputMode={isMoney ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={value}
          onChange={(e) => handleChange(e.target)}
          onBlur={handleBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {!isMoney && <span aria-hidden="true">{unit}</span>}
      </div>
      {error && (
        <p className="emi-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function Select({ label, unit, last, value, onChange }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {upTo(last).map((n) => (
        <option key={n} value={n}>
          {n} {n === 1 ? unit : `${unit}s`}
        </option>
      ))}
    </select>
  );
}

export default function EmiCalculator() {
  const id = useId();
  const [amountText, setAmountText] = useState('5,00,000');
  const [rateText, setRateText] = useState('10');
  const [years, setYears] = useState(5);
  const [months, setMonths] = useState(0);

  const amount = validators.amount(amountText);
  const rate = validators.rate(rateText);
  const tenure = validators.tenure(years, months);
  const isValid = !amount.error && !rate.error && !tenure.error;
  const result = isValid ? calculateEmi(amount.value, rate.value, tenure.value) : null;

  return (
    <section className="emi" aria-labelledby={`${id}-title`}>
      <header className="emi-top">
        <h1 id={`${id}-title`}>Loan EMI calculator</h1>
      </header>

      <div className="emi-card">
        <div className="emi-inputs">
          <NumberField
            field="amount"
            label="Loan amount"
            unit="₹"
            value={amountText}
            check={amount}
            onChange={setAmountText}
          />
          <NumberField
            field="rate"
            label="Interest rate"
            unit="% a year"
            value={rateText}
            check={rate}
            onChange={setRateText}
          />
          <fieldset className="emi-field" aria-describedby={tenure.error ? `${id}-tenure-error` : undefined}>
            <legend>Tenure</legend>
            <div className="emi-selects">
              <Select label="Tenure, years" unit="year" last={LIMITS.maxYears} value={years} onChange={setYears} />
              <Select label="Tenure, months" unit="month" last={11} value={months} onChange={setMonths} />
            </div>
            {tenure.error && (
              <p className="emi-error" id={`${id}-tenure-error`}>
                {tenure.error}
              </p>
            )}
          </fieldset>
        </div>

        <div className="emi-result" aria-live="polite">
          {result ? (
            <>
              <dl>
                <dt>Monthly EMI</dt>
                <dd className="emi-main">₹{formatNumber(result.emi)}</dd>
              </dl>
              <div className="emi-split" aria-hidden="true">
                <div className="emi-split-loan" style={{ flexGrow: amount.value }} />
                <div className="emi-split-interest" style={{ flexGrow: result.totalInterest }} />
              </div>
              <dl className="emi-rows">
                <div>
                  <dt className="emi-key-loan">Loan amount</dt>
                  <dd>₹{formatNumber(amount.value)}</dd>
                </div>
                <div>
                  <dt className="emi-key-interest">Total interest</dt>
                  <dd>₹{formatNumber(result.totalInterest)}</dd>
                </div>
                <div className="emi-total">
                  <dt>Total to repay</dt>
                  <dd>₹{formatNumber(amount.value + result.totalInterest)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p>Enter a valid amount, rate and tenure to see the EMI.</p>
          )}
        </div>
      </div>
    </section>
  );
}
