import { Router } from 'express';
import { list, show } from '../Controllers/properties.controller.js';
import { calculator } from '../Controllers/calculator.controller.js';
import { loadItem } from '../Middlewares/load-item.js';

const router = Router();
router.use((req, res, next) => {
    res.locals.api = true;
    next();
});
router.get('/properties', list);
router.get('/properties/:id', loadItem, show);
router.get('/calculate', calculator);
export default router;
