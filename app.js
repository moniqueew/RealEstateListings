import express from 'express';
import { fileURLToPath } from 'node:url';
import pages from './Routes/pages.routes.js';
import properties from './Routes/properties.routes.js';
import api from './Routes/api.routes.js';
import calculator from './Routes/calculator.routes.js';
import { logger } from './Middlewares/logger.js';
import { notFound } from './Middlewares/not-found.js';
import { errorHandler } from './Middlewares/error-handler.js';

const app = express();
app.set('view engine', 'ejs');
app.set('views', fileURLToPath(new URL('./Views/', import.meta.url)));
app.locals.student = { name: 'Aidos Jambulatov', id: '254615', group: 'SE-2521' };
const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
app.locals.money = (value) => formatter.format(value) + ' ₸';

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(fileURLToPath(new URL('./public/', import.meta.url)), { index: false }));
app.use(logger);
app.use('/', pages);
app.use('/properties', properties);
app.use('/calculator', calculator);
app.use('/api', api);
app.use(notFound);
app.use(errorHandler);
export default app;
