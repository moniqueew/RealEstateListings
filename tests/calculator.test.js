import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMortgage } from '../lib/calculator.js';

test('calculates an annuity mortgage with a 20% down payment', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 20,
        annualRate: 12,
        term: 1,
    });

    assert.equal(result.loanAmount, 8000000);
    assert.equal(result.monthlyPayment, 710790.31);
    assert.equal(result.totalPaid, 8529483.71);
    assert.equal(result.overpayment, 529483.71);
});

test('calculates an annuity mortgage with a 60% down payment', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 60,
        annualRate: 12,
        term: 1,
    });
    assert.equal(result.loanAmount, 4000000);
    assert.equal(result.monthlyPayment, 355395.15);
});

test('calculates a mortgage with a 0% annual rate', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 20,
        annualRate: 0,
        term: 1,
    });
    assert.equal(result.monthlyPayment, 666666.67);
    assert.equal(result.overpayment, 0);
});

test('calculates a mortgage with a 19.99% down payment', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 19.99,
        annualRate: 12,
        term: 1,
    });
    assert.equal(result.lowDownPaymentWarning, true);
});

test('calculates a mortgage with a 20% down payment', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 20,
        annualRate: 12,
        term: 1,
    });
    assert.equal(result.lowDownPaymentWarning, false);
});

test('calculates a mortgage with a 0% down payment', () => {
    const result = calculateMortgage({
        price: 10000000,
        downPayment: 0,
        annualRate: 12,
        term: 1,
    });
    assert.equal(result.loanAmount, 10000000);
    assert.equal(result.lowDownPaymentWarning, true);
});