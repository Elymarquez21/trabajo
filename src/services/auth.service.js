import { AppError } from '../errors.js';
import { Usuarios, Verificaciones } from '../models/auth.model.js';
import { hashPassword, sha256, iguales } from './crypto.util.js';
import { firmarJwt } from './token.service.js';
import { emitirYEnviar } from './verificacion.service.js';
import { bus } from '../events/bus.js';
import { crearEstrategia } from '../strategies/index.js';
import { logger } from '../logger.js';

const MAX_INTENTOS = 5;
const MSG_CODIGO = 'Código inválido, usado o vencido';

export async function registrar({ correo, password, nombre }) {
  if (await Usuarios.porCorreo(correo)) throw new AppError(409, 'El correo ya está registrado');
  const usuario = await Usuarios.crear({ nombre, correo, passwordHash: hashPassword(password) });
  // Observer: se anuncia el hecho; el envío del correo es un observador más.
  const r = await bus.emitir('cuenta.registrada', { usuario });
  if (r.enviar_verificacion?.ok) {
    return { mensaje: 'Cuenta creada. Revise su correo para verificarla.', emailEnviado: true };
  }
  // No se detiene el registro: la persona puede pedir el reenvío
  return { mensaje: 'Cuenta creada, pero no se pudo enviar el correo. Solicite el reenvío.', emailEnviado: false };
}

export async function verificarCodigo({ correo, codigo }) {
  const usuario = await Usuarios.porCorreo(correo);
  const v = usuario && (await Verificaciones.activaCodigo(usuario.id));
  if (!v || !(await Verificaciones.reservarIntento(v.id, MAX_INTENTOS))) throw new AppError(400, MSG_CODIGO);
  if (!iguales(v.hash, sha256(codigo))) throw new AppError(400, MSG_CODIGO);
  await Verificaciones.consumir(v.id);
  await Usuarios.marcarVerificado(usuario.id);
  return { mensaje: 'Correo verificado' };
}

export async function verificarEnlace(token) {
  const usuarioId = await Verificaciones.consumirEnlace(sha256(token));
  if (!usuarioId) throw new AppError(400, 'Enlace inválido, usado o vencido');
  await Usuarios.marcarVerificado(usuarioId);
  return { mensaje: 'Correo verificado' };
}

export async function reenviar({ correo }) {
  const usuario = await Usuarios.porCorreo(correo);
  if (usuario && !usuario.verificado) {
    try { await emitirYEnviar(usuario); } catch (e) { logger.error('Falló el reenvío', e?.text || e?.message || e); }
  }
  // Misma respuesta exista o no el correo: no se revela quién está registrado
  return { mensaje: 'Si el correo corresponde a una cuenta pendiente, se envió la verificación.' };
}

export async function login(credenciales) {
  const usuario = await crearEstrategia('correo').autenticar(credenciales);
  return { token: firmarJwt(usuario), usuario };
}

export async function perfil(id) {
  const usuario = await Usuarios.porId(id);
  if (!usuario) throw new AppError(401, 'Cuenta inexistente');
  return usuario; // toJSON oculta datos sensibles
}
