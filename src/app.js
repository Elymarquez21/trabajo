import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import './events/listeners.js';
import authRoutes from './routes/auth.routes.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: config.corsOrigins.includes('*') ? true : config.corsOrigins }));
app.use(express.json({ limit: '100kb' }));
app.get('/', (_req, res) => res.json({ mensaje: 'srv-autenticacion está activo' }));
app.get('/health', (_req, res) => res.json({ servicio: 'srv-autenticacion', ok: true }));
app.use('/api/auth', authRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
