import { AppError } from '../errors.js';
import { verificarJwt } from '../services/token.service.js';

export function requireAuth(req, _res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Token requerido');
  req.usuario = verificarJwt(token);
  next();
}
