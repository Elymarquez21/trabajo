import { AppError } from '../errors.js';
import { Eslabon, armarCadena } from '../patterns/cadena.js';
import { Usuarios } from '../models/usuario.model.js';
import { Redes } from '../models/red.model.js';
import { Perfiles } from '../models/perfil.model.js';

// 400: el dato enviado apunta a un registro que no existe
const referenciaInexistente = (campo, mensaje) => new AppError(400, 'Referencia inexistente', [{ campo, mensaje }]);

// Eslabones de la cadena de responsabilidad (cada uno: una regla de negocio)
class UsuarioActivoExiste extends Eslabon {
  async verificar({ usuarioId }) {
    if (usuarioId !== undefined && !(await Usuarios.porIdActivo(usuarioId))) throw referenciaInexistente('usuario_id', 'La persona no existe o está inactiva');
  }
}
class RedExiste extends Eslabon {
  async verificar({ redSocialId }) {
    if (redSocialId !== undefined && !(await Redes.porId(redSocialId))) throw referenciaInexistente('red_social_id', 'La red social no existe');
  }
}
class PerfilNoDuplicado extends Eslabon {
  async verificar({ usuarioId, redSocialId, ignorarPerfilId }) {
    if (usuarioId === undefined || redSocialId === undefined) return;
    const existente = await Perfiles.buscar(usuarioId, redSocialId);
    if (existente && existente.id !== ignorarPerfilId) {
      throw new AppError(409, 'La persona ya tiene un perfil en esa red social');
    }
  }
}
class RedSinPerfiles extends Eslabon {
  async verificar({ eliminandoRedId }) {
    if (eliminandoRedId !== undefined && (await Redes.contarPerfiles(eliminandoRedId)) > 0) {
      throw new AppError(409, 'No se puede eliminar: la red social tiene perfiles asociados');
    }
  }
}

// Cadenas que se ejecutan ANTES de cada operación
export const validarNuevoTelefono = armarCadena(new UsuarioActivoExiste());
export const validarPerfil = armarCadena(new UsuarioActivoExiste(), new RedExiste(), new PerfilNoDuplicado());
export const validarEliminarRed = armarCadena(new RedSinPerfiles());
