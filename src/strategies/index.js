import { AppError } from '../errors.js';
import { CorreoStrategy } from './correo.strategy.js';
import { GoogleStrategy, FacebookStrategy } from './oauth.strategy.js';

// Patrón Factory Method: según el método de ingreso pedido se crea la estrategia adecuada.
const CREADORES = {
  correo: () => new CorreoStrategy(),
  google: () => new GoogleStrategy(),
  facebook: () => new FacebookStrategy(),
};

export function crearEstrategia(metodo) {
  const crear = CREADORES[metodo];
  if (!crear) throw new AppError(400, `Método de ingreso desconocido: ${metodo}`);
  return crear();
}
