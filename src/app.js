import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import routes from './routes/reportes.routes.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: config.corsOrigins.includes('*') ? true : config.corsOrigins, exposedHeaders: ['Content-Disposition'] }));
app.get('/', (_req, res) => res.json({ mensaje: 'srv-reportes está activo' }));
app.get('/health', (_req, res) => res.json({ servicio: 'srv-reportes', ok: true }));
app.use('/api/reportes', requireAuth, routes);
app.use(notFound);
app.use(errorHandler);
export default app;
