import { bus } from './bus.js';
import { emitirYEnviar } from '../services/verificacion.service.js';
import { logger } from '../logger.js';

// Suscripciones al evento "cuenta.registrada"
bus.on('cuenta.registrada', 'enviar_verificacion', ({ usuario }) => emitirYEnviar(usuario));
bus.on('cuenta.registrada', 'auditoria', ({ usuario }) => logger.info(`Cuenta registrada: ${usuario.id}`));
