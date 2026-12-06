import { AppError } from '../errors.js';
import { Usuarios } from '../models/usuario.model.js';
import { Persona, aplicarCambios } from '../domain/entidades.js';

const noExiste = () => new AppError(404, 'Usuario no encontrado');
const aPersona = (fila) => new Persona(fila).toJSON(); // la edad la calcula la clase
const conDetalle = ({ telefonos, perfiles, ...fila }) => ({ ...aPersona(fila), telefonos, perfiles });

export const listar = async () => (await Usuarios.listarActivos()).map(aPersona);
export const completos = async () => (await Usuarios.completos()).map(conDetalle);
export async function obtener(id) {
  const [u] = await Usuarios.completos(id);
  if (!u) throw noExiste();
  return conDetalle(u);
}
export async function crear(datos) {
  const nueva = new Persona(datos);
  return aPersona(await Usuarios.crear(nueva.toJSON()));
}
export async function actualizar(id, datos) {
  const fila = await Usuarios.porIdActivo(id);
  if (!fila) throw noExiste();
  const persona = aplicarCambios(new Persona(fila), datos);
  const guardada = await Usuarios.actualizar(id, persona.toJSON());
  if (!guardada) throw noExiste();
  return aPersona(guardada);
}
export async function eliminar(id) {
  if (!(await Usuarios.desactivar(id))) throw noExiste(); // borrado lógico: estado = 0
}
