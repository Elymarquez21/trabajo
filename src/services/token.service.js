import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';

// Mismo JWT para correo, Google y Facebook: id de cuenta, correo y vencimiento (HS256)
export function firmarJwt(usuario) {
  return jwt.sign({ sub: usuario.id, email: usuario.correo }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpiresIn,
  });
}

export function verificarJwt(token) {
  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Token inválido o expirado');
  }
}
