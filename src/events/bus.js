import { logger } from '../logger.js';

// Patrón Observer: quien registra la cuenta solo "emite" un evento; los observadores
// (envío de correo, auditoría...) reaccionan sin que el emisor los conozca.
export class EventBus {
  #oyentes = new Map();

  on(evento, nombre, fn) {
    const lista = this.#oyentes.get(evento) ?? [];
    lista.push({ nombre, fn });
    this.#oyentes.set(evento, lista);
  }

  // Un observador que falla no impide a los demás; el resultado de cada uno queda por nombre.
  async emitir(evento, datos) {
    const resultados = {};
    for (const { nombre, fn } of this.#oyentes.get(evento) ?? []) {
      try {
        await fn(datos);
        resultados[nombre] = { ok: true };
      } catch (error) {
        logger.error(`Observador "${nombre}" falló en ${evento}`, error?.text || error?.message || error);
        resultados[nombre] = { ok: false, error };
      }
    }
    return resultados;
  }
}

export const bus = new EventBus();
