import * as propertyRepository from '../Models/properties.repository.js'

export async function getProperties(query = {}) {
    validateQuery(query)
    let properties = await propertyRepository.findAll();

    const q = query.q?.trim().toLowerCase();

    if (q) {
        properties = properties.filter(property =>
            property.title.toLowerCase().includes(q) ||
            property.city.toLowerCase().includes(q)
        );
    }
    if (query.type) {
        properties = properties.filter(property =>
            property.type === query.type
        );
    }

    const sort = query.sort;
    const order = query.order ?? 'asc';

    if (sort === 'price' || sort === 'areaM2') {
        const direction = order === 'desc' ? -1 : 1;

        properties.sort((a, b) =>
            (a[sort] - b[sort]) * direction
        );
    }
    return properties;
}
function validateQuery(query) {
    const errors = {};

    const allowedTypes = ['apartment', 'house', 'office'];
    const allowedSort = ['price', 'areaM2'];
    const allowedOrder = ['asc', 'desc'];

    if (query.q !== undefined && typeof query.q !== 'string') {
        errors.q = 'Search must be a string';
    }
    if (query.type !== undefined && query.type !== '' && !allowedTypes.includes(query.type)) {
        errors.type = 'invalid property type';
    }
    if (query.sort !== undefined && !allowedSort.includes(query.sort)) {
        errors.sort = 'Sort must be price or areaM2';
    }
    if (query.order !== undefined && !allowedOrder.includes(query.order)) {
        errors.order = 'Order must be asc or desc';
    }
    if (Object.keys(errors).length > 0) {
        const error = new Error('Invalid query parameters');

        error.name = 'ValidationError';
        error.details = errors;

        throw error;
    }
}