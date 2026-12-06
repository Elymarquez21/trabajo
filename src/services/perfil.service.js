import { AppError } from '../errors.js';
import { Perfiles } from '../models/perfil.model.js';
import { Usuarios } from '../models/usuario.model.js';
import { PerfilSocial, aplicarCambios } from '../domain/entidades.js';
import { validarPerfil } from './validaciones.js';

const noExiste = () => new AppError(404, 'Perfil social no encontrado');

// El perfil se identifica por (red social, persona), como en la ruta
async function buscarVigente(redSocialId, usuarioId) {
  const fila = await Perfiles.buscar(usuarioId, redSocialId);
  if (!fila || !(await Usuarios.porIdActivo(usuarioId))) throw noExiste();
  return fila;
}

export const listar = () => Perfiles.listar();
export async function porUsuario(usuarioId) {
  if (!(await Usuarios.porIdActivo(usuarioId))) throw new AppError(404, 'Usuario no encontrado');
  return Perfiles.porUsuario(usuarioId);
}
export async function crear(datos) {
  const nuevo = new PerfilSocial(datos);
  await validarPerfil.manejar({ usuarioId: nuevo.usuario_id, redSocialId: nuevo.red_social_id });
  return Perfiles.crear(nuevo.toJSON());
}
export async function actualizar(redSocialId, usuarioId, datos) {
  const actual = await buscarVigente(redSocialId, usuarioId);
  const perfil = aplicarCambios(new PerfilSocial(actual), datos);
  await validarPerfil.manejar({ usuarioId, redSocialId: perfil.red_social_id, ignorarPerfilId: actual.id });
  return Perfiles.actualizar(actual.id, perfil.toJSON());
}
export async function eliminar(redSocialId, usuarioId) {
  await buscarVigente(redSocialId, usuarioId);
  if (!(await Perfiles.eliminarPorUsuarioRed(usuarioId, redSocialId))) throw noExiste();
}
