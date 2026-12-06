import { AppError } from '../errors.js';
import { logger } from '../logger.js';

const SIN_BASE = new Set(['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT', 'CONNECT_TIMEOUT', 'CONNECTION_CLOSED', '57P01', '57P03']);
const cuerpo = (error, detalles = []) => ({ error, detalles });

export const notFound = (_req, res) => res.status(404).json(cuerpo('Ruta no encontrada'));

// Gestión centralizada de errores (mismo formato en todos los servicios)
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) return res.status(err.status).json(cuerpo(err.message, err.detalles));
  if (err.type === 'entity.parse.failed') return res.status(400).json(cuerpo('JSON mal formado'));
  if (err.type === 'entity.too.large') return res.status(413).json(cuerpo('Cuerpo demasiado grande'));
  if (err.code === '23505') return res.status(409).json(cuerpo('El registro ya existe'));
  if (err.code === '23503') {
    return req.method === 'DELETE'
      ? res.status(409).json(cuerpo('No se puede eliminar: tiene datos asociados'))
      : res.status(400).json(cuerpo('Referencia inexistente'));
  }
  if (err.code === '22001') return res.status(400).json(cuerpo('Un texto supera el tamaño permitido'));
  if (err.code === '22P02') return res.status(400).json(cuerpo('Formato de dato inválido'));
  if (err.code === '22003') return res.status(400).json(cuerpo('Número fuera de rango'));
  if (err.code === '22021') return res.status(400).json(cuerpo('El texto contiene caracteres no permitidos'));
  if (SIN_BASE.has(err.code)) {
    logger.error('Base de datos no disponible', err);
    return res.status(503).json(cuerpo('La base de datos no responde'));
  }
  logger.error('Error no controlado', err);
  res.status(500).json(cuerpo('Error interno del servidor'));
}
