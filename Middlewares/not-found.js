export function notFound(req, res, next) {
    const error = new Error('The requested page or property could not be found.');
    error.status = 404;
    error.name = 'NotFound';
    next(error);
}
