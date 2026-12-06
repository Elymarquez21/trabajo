import 'dotenv/config';

const need = (k) => {
  if (!process.env[k]) throw new Error(`Falta la variable de entorno ${k}`);
  return process.env[k];
};
const gestionUrl = need('GESTION_URL').replace(/\/$/, '');
if (process.env.NODE_ENV === 'production' && !gestionUrl.startsWith('https://')) {
  throw new Error('GESTION_URL debe usar HTTPS en producción');
}
export const config = {
  port: Number(process.env.PORT) || 3002,
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map((v) => v.trim()),
  tz: process.env.TZ_NEGOCIO || 'America/Bogota',
  jwtSecret: need('JWT_SECRET'),
  gestionUrl,
  timeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 75_000,
};
