import { AppError } from '../errors.js';
import { logger } from '../logger.js';

// Patrón Decorator: envuelven una función async añadiéndole comportamiento sin tocar su código.

// Reintenta solo fallos transitorios del otro servicio (502/503), nunca un 401.
export const conReintentos = (fn, { intentos = 3, esperaMs = 300 } = {}) => async (...args) => {
  for (let i = 1; ; i++) {
    try {
      return await fn(...args);
    } catch (e) {
      const transitorio = e instanceof AppError && [502, 503].includes(e.status) && !e.agotado;
      if (!transitorio || i >= intentos) throw e;
      logger.warn(`Reintento ${i}/${intentos - 1} tras: ${e.message}`);
      await new Promise((r) => setTimeout(r, esperaMs * i));
    }
  }
};

// Registra cuánto tarda cada llamada entre servicios.
export const conTiempo = (fn, etiqueta) => async (...args) => {
  const t0 = performance.now();
  try {
    return await fn(...args);
  } finally {
    logger.info(`${etiqueta} tardó ${Math.round(performance.now() - t0)} ms`);
  }
};
