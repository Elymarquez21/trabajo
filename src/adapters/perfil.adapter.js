import { AppError } from '../errors.js';

const limpio = (c) => (typeof c === 'string' && c.trim() ? c.trim().toLowerCase() : null);

// Patrón Adapter: Google y Facebook devuelven JSON distintos; aquí se convierten
// al mismo formato { id, correo, nombre } que entiende el resto del servicio.
export function adaptarGoogle(p) {
  if (!p?.sub) throw new AppError(502, 'Google no devolvió un perfil válido');
  return { id: String(p.sub), correo: p.email_verified === false ? null : limpio(p.email), nombre: p.name ?? null };
}

export function adaptarFacebook(p) {
  if (!p?.id) throw new AppError(502, 'Facebook no devolvió un perfil válido');
  return { id: String(p.id), correo: limpio(p.email), nombre: p.name ?? null };
}
