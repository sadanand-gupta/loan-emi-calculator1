# Loan EMI calculator

![Loan EMI calculator showing a ₹5,00,000 loan at 10% for 1 year, with a monthly EMI of ₹43,958](docs/loan-emi-calculator.png)

- **What it does:** a React app that shows the monthly EMI, total interest and total to repay on a loan.
- **How to use it:** enter the loan amount, yearly interest rate and tenure; the result updates as you type.
- **Formula:** `EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`, where `P` is the loan amount, `r` the monthly rate and `n` the number of months.
- **Run it:** with Node.js 22.13+ (22 series) or 24, run `npm install`, then `npm run dev`; run the tests with `npm test`.
