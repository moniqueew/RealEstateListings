import { propertySchema } from '../Services/property-schema.js';

export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    const status =
        err.name === 'ValidationError'
            ? 400
            : Number.isInteger(err.status) && err.status >= 400 && err.status < 500
              ? err.status
              : 500;
    if (status === 500) console.error(err.stack);
    const message =
        status === 500
            ? 'Something went wrong. Please try again later.'
            : err.type === 'entity.parse.failed'
              ? 'Malformed JSON.'
              : err.message;
    const details = status === 500 ? undefined : err.details;
    res.status(status);
    if (req.originalUrl.split('?')[0].match(/^\/api(?:\/|$)/)) {
        const names = {
            400: 'ValidationError',
            404: 'NotFound',
            409: 'Conflict',
            500: 'InternalServerError',
        };
        return res.json({ error: names[status] || 'RequestError', message, details });
    }
    if (res.locals.propertyForm && [400, 409].includes(status)) {
        return res.render('properties/form', {
            schema: propertySchema,
            item: req.item,
            values: req.body || {},
            errors: details || {},
            message,
        });
    }
    res.render('error', { status, message, details });
}
