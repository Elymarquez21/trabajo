import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';

// Este servicio NO firma tokens: solo los verifica. 401 si falta, es falso o expiro.
export function requireAuth(req, _res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Token requerido');
  try {
    req.usuario = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Token inválido o expirado');
  }
  next();
}
