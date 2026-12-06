import { AppError } from '../errors.js';
import { Usuarios } from '../models/auth.model.js';

// Patrón Strategy (1/3): ingreso con correo y contraseña. Todas las estrategias
// exponen autenticar(credenciales) y devuelven el Usuario autenticado.
export class CorreoStrategy {
  async autenticar({ correo, password }) {
    const usuario = await Usuarios.porCorreo(correo);
    if (!usuario || !usuario.passwordCoincide(password)) {
      throw new AppError(401, 'Correo o clave incorrectos'); // mismo mensaje en ambos casos
    }
    if (!usuario.verificado) throw new AppError(403, 'Debe verificar su correo antes de iniciar sesión');
    return usuario;
  }
}
