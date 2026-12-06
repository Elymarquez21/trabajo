// Patrón Singleton: una única conexión (pool) compartida por todo el servicio.
import postgres from 'postgres';
import { config } from './config.js';

let instancia;
export function getDb() {
  if (!instancia) {
    instancia = postgres(config.databaseUrl, { ssl: process.env.DB_SSL === 'false' ? false : 'require', max: Number(process.env.DB_MAX) || 5, prepare: false });
  }
  return instancia;
}
