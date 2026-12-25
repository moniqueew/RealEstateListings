import { getPropertyById } from '../Services/properties.service.js';
import { notFound } from './not-found.js';

export async function loadItem(req, res, next) {
    req.item = await getPropertyById(req.params.id);
    if (!req.item) return notFound(req, res, next);
    next();
}
