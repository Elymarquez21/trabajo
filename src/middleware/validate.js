import { AppError } from '../errors.js';

// Valida body/params con zod; ante error responde 400 indicando qué campo falló.
// El resultado limpio (sin campos no permitidos) queda en req.valid[source].
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const r = schema.safeParse(req[source]);
  if (!r.success) {
    throw new AppError(400, 'Datos inválidos',
      r.error.issues.map((i) => ({ campo: i.path.join('.') || source, mensaje: i.message })));
  }
  req.valid ??= {};
  req.valid[source] = r.data;
  next();
};
