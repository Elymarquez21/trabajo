import { config } from '../config.js';
import { AppError } from '../errors.js';
import { logger } from '../logger.js';
import { obtenerPersonas } from './gestion.client.js';
import { conReintentos, conTiempo } from './decoradores.js';
import { dibujarPdf } from './pdf.js';

// Decorator en uso real: la llamada a gestión se reintenta y se mide.
const pedirPersonas = conTiempo(conReintentos(obtenerPersonas, { intentos: 3 }), 'srv-gestion /api/usuarios/completo');

// Patrón Facade: un solo método que oculta los tres pasos (consultar, organizar, dibujar).
export async function generarReporte({ correoSolicitante, authorization }) {
  const personas = await pedirPersonas(authorization);                      // 1. consultar
  const ahora = new Date();
  const generadoEn = ahora.toLocaleString('es-CO', { timeZone: config.tz, dateStyle: 'long', timeStyle: 'medium' });
  const fecha = ahora.toLocaleDateString('sv-SE', { timeZone: config.tz }); // AAAA-MM-DD
  let buffer;
  try {
    buffer = await dibujarPdf({ personas, correoSolicitante, generadoEn }); // 2-3. organizar y dibujar
  } catch (error) {
    logger.error('Falló la generación del PDF', error);
    throw new AppError(500, 'No se pudo generar el PDF');
  }
  return { buffer, nombreArchivo: `reporte_personas_${fecha}.pdf` };
}
