import { AppError } from '../errors.js';
import { Telefonos } from '../models/telefono.model.js';
import { Usuarios } from '../models/usuario.model.js';
import { Telefono, aplicarCambios } from '../domain/entidades.js';
import { validarNuevoTelefono } from './validaciones.js';

const noExiste = () => new AppError(404, 'Teléfono no encontrado');

// Un teléfono de una persona desactivada ya no se puede modificar
async function buscarVigente(id) {
  const fila = await Telefonos.porId(id);
  if (!fila || !(await Usuarios.porIdActivo(fila.usuario_id))) throw noExiste();
  return fila;
}

export const listar = () => Telefonos.listar();
export async function porUsuario(usuarioId) {
  if (!(await Usuarios.porIdActivo(usuarioId))) throw new AppError(404, 'Usuario no encontrado');
  return Telefonos.porUsuario(usuarioId);
}
export async function crear(datos) {
  const nuevo = new Telefono(datos);
  await validarNuevoTelefono.manejar({ usuarioId: nuevo.usuario_id });
  return Telefonos.crear(nuevo.toJSON());
}
export async function actualizar(id, datos) {
  const telefono = aplicarCambios(new Telefono(await buscarVigente(id)), datos);
  return Telefonos.actualizar(id, telefono.toJSON());
}
export async function eliminar(id) {
  await buscarVigente(id);
  if (!(await Telefonos.eliminar(id))) throw noExiste();
}
