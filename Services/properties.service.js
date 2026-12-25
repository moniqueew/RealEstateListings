import * as propertyRepository from '../Models/properties.repository.js';

export async function getProperties(query = {}) {
    validateQuery(query);
    let properties = await propertyRepository.findAll();

    const q = query.q?.trim().toLowerCase();

    if (q) {
        properties = properties.filter(
            (property) =>
                property.title.toLowerCase().includes(q) || property.city.toLowerCase().includes(q),
        );
    }
    if (query.type) {
        properties = properties.filter((property) => property.type === query.type);
    }

    const sort = query.sort;
    const order = query.order ?? 'asc';

    if (sort === 'price' || sort === 'areaM2') {
        const direction = order === 'desc' ? -1 : 1;

        properties.sort((a, b) => (a[sort] - b[sort]) * direction);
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
    for (const key of ['page', 'limit']) {
        const raw = query[key];
        if (
            raw !== undefined &&
            (typeof raw !== 'string' ||
                !/^[1-9]\d*$/.test(raw) ||
                !Number.isSafeInteger(Number(raw)) ||
                (key === 'limit' && Number(raw) > 100))
        ) {
            errors[key] = key === 'limit' ? 'Limit must be 1–100.' : 'Page must be a positive integer.';
        }
    }
    if (Object.keys(errors).length > 0) {
        const error = new Error('Invalid query parameters');

        error.name = 'ValidationError';
        error.details = errors;

        throw error;
    }
}
function validateBusinessRules(property) {
    if (property.type === 'house' && property.rooms < 1) {
        const error = new Error('Business rule violation');

        error.name = 'ValidationError';

        error.details = {
            rooms: 'A house must have at least one room',
        };
        throw error;
    }
}
export async function createProperty(property) {
    validateBusinessRules(property);

    return propertyRepository.create(property);
}

export async function getPropertyById(id) {
    return propertyRepository.findById(id);
}
export async function updateProperty(id, changes, loaded) {
    const existingProperty = loaded ?? (await propertyRepository.findById(id));

    if (!existingProperty) {
        return null;
    }

    const updatedProperty = {
        ...existingProperty,
        ...changes,
    };
    validateBusinessRules(updatedProperty);

    return propertyRepository.update(id, changes);
}
export async function deleteProperty(id) {
    return propertyRepository.remove(id);
}
