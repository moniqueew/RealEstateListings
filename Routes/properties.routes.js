import { Router } from 'express';
import * as controller from '../Controllers/properties.controller.js';
import { loadItem } from '../Middlewares/load-item.js';
import { validate } from '../Middlewares/validate.js';
import { propertySchema } from '../Services/property-schema.js';

const router = Router();
const validateForm = validate(propertySchema);
function markForm(req, res, next) {
    res.locals.propertyForm = true;
    next();
}

router.get('/', controller.list);
router.get('/new', controller.form);
router.post('/', markForm, validateForm, controller.create);
router.get('/:id', loadItem, controller.show);
router.get('/:id/edit', loadItem, controller.form);
router.post('/:id', loadItem, markForm, validateForm, controller.update);
router.post('/:id/delete', loadItem, controller.remove);
export default router;
