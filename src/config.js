import 'dotenv/config';

const need = (k) => {
  if (!process.env[k]) throw new Error(`Falta la variable de entorno ${k}`);
  return process.env[k];
};

export const config = {
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map((v) => v.trim()),
  tz: process.env.TZ_NEGOCIO || 'America/Bogota',
  port: Number(process.env.PORT) || 3001,
  databaseUrl: need('DATABASE_URL'),
  jwtSecret: need('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  publicUrl: need('PUBLIC_URL').replace(/\/$/, ''),
  appRedirectUrl: need('APP_REDIRECT_URL'),
  google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET },
  facebook: { clientId: process.env.FACEBOOK_CLIENT_ID, clientSecret: process.env.FACEBOOK_CLIENT_SECRET },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID,
    publicKey: process.env.EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY,
  },
};
