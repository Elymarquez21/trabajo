import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import api from './routes/index.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: config.corsOrigins.includes('*') ? true : config.corsOrigins }));
app.use(express.json({ limit: '100kb' }));
app.get('/', (_req, res) => res.json({ mensaje: 'srv-gestion está activo' }));
app.get('/health', (_req, res) => res.json({ servicio: 'srv-gestion', ok: true }));
app.use('/api', requireAuth, api); // toda cuenta con sesión válida accede a todo
app.use(notFound);
app.use(errorHandler);
export default app;
