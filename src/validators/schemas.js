import { z } from 'zod';
import { hoyISO } from '../utils/fechas.js';

// Tamaños = tamaño de las columnas en schema.sql
export const LIMITES = { nombre: 80, apellido: 80, ciudad: 80, telefono: 20, red: 50, url: 300 };

const entero = z.coerce.number({ invalid_type_error: 'Debe ser un entero positivo' })
  .int('Debe ser un entero positivo').positive('Debe ser un entero positivo')
  .max(2147483647, 'Número fuera de rango'); // tope de INTEGER en PostgreSQL

const texto = (max) => z.string({ required_error: 'Es obligatorio', invalid_type_error: 'Debe ser texto' })
  .trim().min(1, 'Es obligatorio').max(max, `Máximo ${max} caracteres`)
  .refine((s) => !s.includes('\u0000'), 'Contiene caracteres no permitidos');

const esFechaReal = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
const fechaNacimiento = z.string({ required_error: 'Es obligatoria', invalid_type_error: 'Debe ser texto' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato AAAA-MM-DD')
  .refine(esFechaReal, 'La fecha no existe')
  .refine((s) => s >= '1900-01-01', 'La fecha es demasiado antigua')
  .refine((s) => s <= hoyISO(), 'La fecha no puede ser futura');

const telefono = z.string({ required_error: 'Es obligatorio', invalid_type_error: 'Debe ser texto' })
  .trim().regex(/^\+?[0-9]{7,15}$/, 'Debe tener entre 7 y 15 dígitos (admite + inicial)');
const tipoTelefono = z.enum(['Celular', 'Fijo', 'Trabajo', 'Otro'],
  { errorMap: () => ({ message: 'Debe ser Celular, Fijo, Trabajo u Otro' }) });

const urlWeb = z.string({ required_error: 'Es obligatoria', invalid_type_error: 'Debe ser texto' })
  .trim().max(LIMITES.url, `Máximo ${LIMITES.url} caracteres`)
  .refine((u) => /^https?:\/\//i.test(u) && URL.canParse(u), 'Debe empezar por http:// o https:// y ser una dirección válida');

// Los campos de control (edad, estado, id) NO están en los esquemas: zod descarta
// todo lo que el cliente envíe de más, así que nunca se toman de la petición.
const noVacio = (s) => s.refine((o) => Object.keys(o).length > 0, 'Envíe al menos un campo');

export const reglas = {
  id: entero,
  nombre: texto(LIMITES.nombre), apellido: texto(LIMITES.apellido), ciudad: texto(LIMITES.ciudad),
  fechaNacimiento, numero: telefono, tipo: tipoTelefono, activo: z.boolean(),
  red: texto(LIMITES.red), url: urlWeb,
};

const usuarioBase = z.object({
  nombre: texto(LIMITES.nombre), apellido: texto(LIMITES.apellido),
  fecha_nacimiento: fechaNacimiento, ciudad: texto(LIMITES.ciudad),
});
const telefonoBase = z.object({ usuario_id: entero, numero: telefono, tipo: tipoTelefono, activo: z.boolean().optional() });
const perfilBase = z.object({ usuario_id: entero, red_social_id: entero, url_perfil: urlWeb });

export const esquemas = {
  usuarioCrear: usuarioBase,
  usuarioActualizar: noVacio(usuarioBase.partial()),
  telefonoCrear: telefonoBase,
  telefonoActualizar: noVacio(telefonoBase.omit({ usuario_id: true }).partial()),
  redCrear: z.object({ nombre: texto(LIMITES.red) }),
  redActualizar: noVacio(z.object({ nombre: texto(LIMITES.red) }).partial()),
  perfilCrear: perfilBase,
  perfilActualizar: noVacio(perfilBase.omit({ usuario_id: true }).partial()), // red_social_id: mover a otra red
};

export const params = {
  id: z.object({ id: entero }),
  usuarioId: z.object({ usuarioId: entero }),
  redUsuario: z.object({ redSocialId: entero, usuarioId: entero }),
};
