import { Router } from 'express';
import { calculator } from '../Controllers/calculator.controller.js';
const router = Router();
router.get('/', calculator);
export default router;
