function parseField(raw, rules) {
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (value == null || value === '') {
        return rules.required ? { error: 'This field is required.' } : {};
    }

    if (rules.type === 'enum') {
        return rules.values.includes(value) ? { value } : { error: 'Choose a listed option.' };
    }

    if (rules.type === 'date') {
        if (
            typeof value !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            !Number.isFinite(Date.parse(value)) ||
            new Date(value).toISOString().slice(0, 10) !== value
        ) {
            return { error: 'Use a valid date in YYYY-MM-DD format.' };
        }
    } else if (rules.type === 'string') {
        if (typeof value !== 'string') return { error: 'Enter text.' };
        if (value.length < rules.min) return { error: 'Minimum length: ' + rules.min };
        if (value.length > rules.max) return { error: 'Maximum length: ' + rules.max };
        return { value };
    } else if (rules.type === 'number' || rules.type === 'integer') {
        if (
            typeof value !== 'number' &&
            (typeof value !== 'string' || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value))
        ) {
            return { error: 'Enter a number.' };
        }
        const number = Number(value);
        if (!Number.isFinite(number)) return { error: 'Enter a finite number.' };
        if (rules.type === 'integer' && !Number.isInteger(number))
            return { error: 'Enter a whole number.' };
        return checkBounds(number, rules);
    } else if (rules.type !== undefined) {
        throw new TypeError('Unknown schema type: ' + rules.type);
    }
    return checkBounds(value, rules);
}

function checkBounds(value, rules) {
    if (value <= rules.exclusiveMin) return { error: 'Must be greater than ' + rules.exclusiveMin };
    if (value < rules.min) return { error: 'Minimum: ' + rules.min };
    if (value > rules.max) return { error: 'Maximum: ' + rules.max };
    return { value };
}

export function validate(schema) {
    return function (req, res, next) {
        const errors = {};
        const values = {};
        for (const [field, rules] of Object.entries(schema)) {
            const { value, error } = parseField(req.body?.[field], rules);
            if (error) errors[field] = error;
            else if (value !== undefined) values[field] = value;
        }
        if (Object.keys(errors).length) {
            const error = new Error('Validation failed');
            error.name = 'ValidationError';
            error.status = 400;
            error.details = errors;
            return next(error);
        }
        req.validated = values;
        next();
    };
}
