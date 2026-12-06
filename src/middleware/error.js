import { AppError } from '../errors.js';
import { logger } from '../logger.js';

const cuerpo = (error, detalles = []) => ({ error, detalles });

export const notFound = (_req, res) => res.status(404).json(cuerpo('Ruta no encontrada'));

// Gestión centralizada de errores (mismo formato en todos los servicios)
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) return res.status(err.status).json(cuerpo(err.message, err.detalles));
  if (err.type === 'entity.parse.failed') return res.status(400).json(cuerpo('JSON mal formado'));
  if (err.type === 'entity.too.large') return res.status(413).json(cuerpo('Cuerpo demasiado grande'));
  logger.error('Error no controlado', err);
  res.status(500).json(cuerpo('Error interno del servidor'));
}
