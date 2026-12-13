export function calculateMortgage(input) {
    const price = Number(input.price);
    const downPaymentPct = Number(input.downPayment);
    const annualRate = Number(input.annualRate);
    const termYears = Number(input.term);

    const downPaymentAmount = price * (downPaymentPct / 100);
    const loanAmount = price - downPaymentAmount;
    const months = termYears * 12;
    const monthlyRate = annualRate / 12 / 100;

    let monthlyPayment;
    if (monthlyRate === 0) {
        monthlyPayment = loanAmount / months;
    }
    else {
        monthlyPayment = (loanAmount * monthlyRate) / (1 -(1+ monthlyRate) ** (-months));
    }
    const totalPaid = monthlyPayment * months;
    const overpayment = totalPaid - loanAmount;

    const round = (num) => Math.round(num * 100) / 100;

    return {
        price: round(price),
        downPaymentPct: round(downPaymentPct),
        downPaymentAmount: round(downPaymentAmount),
        loanAmount: round(loanAmount),
        monthlyPayment: round(monthlyPayment),
        totalPaid: round(totalPaid),
        overpayment: round(overpayment),
        lowDownPaymentWarning: downPaymentPct < 20,
    };
}
