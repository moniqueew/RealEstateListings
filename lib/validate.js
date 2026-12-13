export function validateMortgageInput(input = {}) {
    const errors = {};

    const priceRaw = String(input.price ?? '').trim();
    const price = Number(priceRaw);
    if (!priceRaw || !Number.isFinite(price) || price <= 0) {
        errors.price = "Price must be a positive number";
    }

    const downPaymentRaw = String(input.downPayment ?? '').trim();
    const downPayment = Number(downPaymentRaw);
    if (!downPaymentRaw || !Number.isFinite(downPayment) || downPayment < 0 || downPayment > 99) {
        errors.downPayment = "Down payment must be a number between 0 and 99%";
    }

    const annualRateRaw = String(input.annualRate ?? '').trim();
    const annualRate = Number(annualRateRaw);
    if (!annualRateRaw || !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100) {
        errors.annualRate = "Annual rate must be a number between 0 and 100%";
    }

    const termRaw = String(input.term ?? '').trim();
    const term = Number(termRaw);
    if (!termRaw || !Number.isInteger(term) || term < 1 || term > 50) {
        errors.term = "Term must be a positive integer between 1 and 50 years";
    }

    const ok = Object.keys(errors).length === 0;

    return {
        ok,
        values: {
            price,
            downPayment,
            annualRate,
            term,
        },
        errors,
        };
    }
