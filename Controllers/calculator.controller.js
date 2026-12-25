import { calculateMortgage } from '../lib/calculator.js';
import { validateMortgageInput } from '../lib/validate.js';

export function calculator(req, res) {
    const input = req.query;
    const render = (result = null, errors = {}) => res.render('calculator', { input, result, errors });
    if (!res.locals.api && !Object.keys(input).length) return render();

    const { values, errors } = validateMortgageInput(input);
    for (const field of Object.keys(values)) {
        if (Array.isArray(input[field])) errors[field] = 'Enter a single value.';
    }
    const result = Object.keys(errors).length ? null : calculateMortgage(values);
    if (result && !Object.values(result).every((x) => typeof x === 'boolean' || Number.isFinite(x))) {
        errors.price = 'These values exceed the supported calculation range.';
    }
    if (Object.keys(errors).length) {
        if (!res.locals.api) {
            res.status(400);
            return render(null, errors);
        }
        const error = new Error('Invalid mortgage inputs');
        error.name = 'ValidationError';
        error.details = errors;
        throw error;
    }
    if (res.locals.api)
        return res.json({ input: values, result, calculatedAt: new Date().toISOString() });
    return render(result);
}
