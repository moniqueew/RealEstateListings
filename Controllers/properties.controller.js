import * as service from '../Services/properties.service.js';
import { propertySchema } from '../Services/property-schema.js';
import { notFound } from '../Middlewares/not-found.js';

export async function list(req, res) {
    const properties = await service.getProperties(
        res.locals.api ? req.query : { sort: 'price', ...req.query },
    );
    const paged = !res.locals.api || req.query.page !== undefined || req.query.limit !== undefined;
    const limit = Number(req.query.limit ?? 6);
    const page = Number(req.query.page ?? 1);
    const start = (page - 1) * limit;
    const items = paged ? properties.slice(start, start + limit) : properties;
    if (res.locals.api) return res.json(items);

    const link = (target) => {
        const params = new URLSearchParams({ page: target, limit });
        for (const key of ['q', 'type', 'sort', 'order']) {
            if (req.query[key]) params.set(key, req.query[key]);
        }
        return '/properties?' + params;
    };
    res.render('properties/list', {
        items,
        total: properties.length,
        query: req.query,
        limit,
        page,
        types: propertySchema.type.values,
        previous: page > 1 ? link(page - 1) : null,
        next: start + limit < properties.length ? link(page + 1) : null,
    });
}

export function show(req, res) {
    if (res.locals.api) return res.json(req.item);
    res.render('properties/show', { item: req.item, msg: req.query.msg });
}

export function form(req, res) {
    res.render('properties/form', {
        schema: propertySchema,
        item: req.item,
        values: req.item || {},
        errors: {},
        message: '',
    });
}

export async function create(req, res) {
    const item = await service.createProperty(req.validated);
    res.redirect(303, '/properties/' + item.id + '?msg=created');
}

export async function update(req, res, next) {
    const item = await service.updateProperty(req.item.id, req.validated, req.item);
    if (!item) return notFound(req, res, next);
    res.redirect(303, '/properties/' + item.id + '?msg=updated');
}

export async function remove(req, res, next) {
    if (!(await service.deleteProperty(req.item.id))) return notFound(req, res, next);
    res.redirect(303, '/properties?msg=deleted');
}
