import 'dotenv/config';

const need = (k) => {
  if (!process.env[k]) throw new Error(`Falta la variable de entorno ${k}`);
  return process.env[k];
};
export const config = {
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map((v) => v.trim()),
  tz: process.env.TZ_NEGOCIO || 'America/Bogota',
  port: Number(process.env.PORT) || 3000,
  databaseUrl: need('DATABASE_URL'),
  jwtSecret: need('JWT_SECRET'),
};
