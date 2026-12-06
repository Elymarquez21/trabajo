import { AppError } from '../errors.js';
import { Redes } from '../models/red.model.js';
import { RedSocial, aplicarCambios } from '../domain/entidades.js';
import { validarEliminarRed } from './validaciones.js';

const noExiste = () => new AppError(404, 'Red social no encontrada');

export const listar = () => Redes.listar();
export const crear = (datos) => Redes.crear(new RedSocial(datos).toJSON()); // nombre repetido -> 409 (unique)
export async function actualizar(id, datos) {
  const fila = await Redes.porId(id);
  if (!fila) throw noExiste();
  const red = aplicarCambios(new RedSocial(fila), datos);
  return Redes.actualizar(id, red.toJSON());
}
export async function eliminar(id) {
  if (!(await Redes.porId(id))) throw noExiste();
  await validarEliminarRed.manejar({ eliminandoRedId: id }); // 409 si tiene perfiles
  await Redes.eliminar(id);
}
