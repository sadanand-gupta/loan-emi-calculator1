# Loan EMI calculator

A small React component that works out the monthly EMI (equated monthly instalment) and total interest on a loan. Enter the loan amount, interest rate and tenure, and the result updates as you type.

![Loan EMI calculator showing a ₹5,00,000 loan at 10% for 1 year, with a monthly EMI of ₹43,958](docs/loan-emi-calculator.png)

## Run it

You need [Node.js](https://nodejs.org/) 22.13 or later in the 22 series, or Node.js 24.

```bash
git clone https://github.com/sadanand-gupta/loan-emi-calculator1.git
cd loan-emi-calculator1
npm install
npm run dev
```

Then open the address shown in the terminal, usually http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm test` | Runs the tests |
| `npm run build` | Builds the site into the `dist` folder |
| `npm run preview` | Serves the built site on your computer |

## How to use it

1. Enter the **loan amount** in rupees.
2. Enter the yearly **interest rate**.
3. Choose the **tenure** in years and months.
4. Read the **monthly EMI**, **total interest** and **total to repay** in the yellow panel.

### What each input accepts

| Input | Accepted values |
|---|---|
| Loan amount | Whole rupees from ₹1,000 to ₹10,00,00,000 (10 crore) |
| Interest rate | 0% to 36% a year, with up to 3 decimals |
| Tenure | 1 month to 30 years |

Letters and symbols can't be typed into the number fields. If a value is empty or out of range, a message appears under the field and the result is hidden until it is corrected.

## How the EMI is calculated

The calculator uses the standard reducing-balance formula, where interest is charged each month only on the amount still owed:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` is the loan amount.
- `r` is the monthly interest rate: yearly rate ÷ 12 ÷ 100.
- `n` is the tenure in months.

The other two figures follow from the EMI:

```
Total to repay = EMI × n
Total interest = Total to repay − P
```

At 0% interest, the EMI is the loan amount divided by the number of months.

### Example from the screenshot

A loan of ₹5,00,000 at 10% a year for 1 year:

| Step | Working | Result |
|---|---|---|
| Monthly rate, `r` | 10 ÷ 12 ÷ 100 | 0.0083333 |
| Growth, `(1 + r)^n` | 1.0083333^12 | 1.1047131 |
| **Monthly EMI** | 5,00,000 × 0.0083333 × 1.1047131 ÷ 0.1047131 | **₹43,958** |
| **Total to repay** | 43,957.94 × 12 | **₹5,27,495** |
| **Total interest** | 5,27,495 − 5,00,000 | **₹27,495** |

Amounts are shown to the nearest rupee, but the totals use the unrounded EMI. A lender's figures can differ by a few rupees because of its own rounding, and they may also include fees, which this calculator does not cover.

## What the colours mean

| Colour | Where it appears | Meaning |
|---|---|---|
| Yellow | Right-hand panel | The result |
| Blue | Bar and "Loan amount" | The money you borrowed |
| Orange-red | Bar and "Total interest" | The extra you pay as interest |
| Red | Input border and message | A value that needs correcting |
| Teal | Page background and the outline of the selected field | Design only |

The whole bar stands for the total you repay. The longer the orange-red part, the more of your money goes to interest. In the screenshot, interest is about 5% of the total.

To change the colours, edit the values at the top of [`src/EmiCalculator.css`](src/EmiCalculator.css).

## Project files

| File | Purpose |
|---|---|
| [`src/EmiCalculator.jsx`](src/EmiCalculator.jsx) | The calculator component |
| [`src/EmiCalculator.css`](src/EmiCalculator.css) | Styles and colours |
| [`src/emi.js`](src/emi.js) | EMI formula, input limits and validation |
| [`src/emi.test.js`](src/emi.test.js), [`src/EmiCalculator.test.jsx`](src/EmiCalculator.test.jsx) | Tests |
| [`src/main.jsx`](src/main.jsx) | Starts the app and loads the fonts |

To use the calculator in another React app, copy `EmiCalculator.jsx`, `EmiCalculator.css` and `emi.js`, then render `<EmiCalculator />`.
