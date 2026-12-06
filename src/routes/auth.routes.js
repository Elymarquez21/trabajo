import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import * as c from '../controllers/auth.controller.js';

const correo = z.string().trim().toLowerCase().email().max(254);
// Regla de contraseña (un solo lugar): mínimo 8 caracteres, mayúscula, minúscula y número
const password = z.string().min(8, 'Mínimo 8 caracteres').max(128)
  .regex(/[A-Z]/, 'Debe incluir una mayúscula').regex(/[a-z]/, 'Debe incluir una minúscula').regex(/[0-9]/, 'Debe incluir un número');
const registroSchema = z.object({
  correo,
  password,
  nombre: z.string().trim().min(1).max(100),
});
const verificarSchema = z.object({ correo, codigo: z.string().regex(/^\d{6}$/, 'Codigo de 6 digitos') });
const correoSchema = z.object({ correo });
const loginSchema = z.object({ correo, password: z.string().min(1).max(128) });
const tokenQuery = z.object({ token: z.string().min(10).max(200) });
const codigoBody = z.object({ codigo: z.string().min(10).max(200) });
const codigoQuery = z.object({ codigo: z.string().min(1).max(200) });

const r = Router();
r.post('/registro', validate(registroSchema), c.registro);
r.post('/verificar', validate(verificarSchema), c.verificarCodigo);
r.get('/verificar', validate(tokenQuery, 'query'), c.verificarEnlace);
r.post('/reenviar-verificacion', validate(correoSchema), c.reenviar);
r.post('/login', validate(loginSchema), c.login);

for (const p of ['google', 'facebook']) {
  r.get(`/${p}`, c.oauthInicio(p));
  r.get(`/${p}/callback`, c.oauthCallback(p));
}
r.post('/oauth/token', validate(codigoBody), c.oauthToken);
r.get('/oauth/resultado', validate(codigoQuery, 'query'), c.oauthResultado);

r.get('/perfil', requireAuth, c.perfil);
export default r;
