import { config } from '../config.js';
import { Verificaciones } from '../models/auth.model.js';
import { sha256, randomToken, codigo6 } from './crypto.util.js';
import { enviarVerificacion } from './email.service.js';

// Genera código (15 min) y enlace (24 h), los guarda como hash y envía el correo.
export async function emitirYEnviar(usuario) {
  const codigo = codigo6();
  const token = randomToken();
  await Verificaciones.invalidarPrevias(usuario.id);
  await Verificaciones.crearVarias([
    { usuario_id: usuario.id, tipo: 'codigo', hash: sha256(codigo), expira: new Date(Date.now() + 15 * 60_000) },
    { usuario_id: usuario.id, tipo: 'enlace', hash: sha256(token), expira: new Date(Date.now() + 24 * 3_600_000) },
  ]);
  const enlace = `${config.publicUrl}/api/auth/verificar?token=${token}`;
  await enviarVerificacion({ correo: usuario.correo, nombre: usuario.nombre, codigo, enlace });
}
