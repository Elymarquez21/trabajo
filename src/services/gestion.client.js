import { config } from '../config.js';
import { AppError } from '../errors.js';

// Reportes NO toca la base de datos: pide las personas a srv-gestion por HTTPS,
// reenviando el token del usuario. GET /api/usuarios/completo trae teléfonos y perfiles juntos.
export async function obtenerPersonas(authorization) {
  let r;
  try {
    r = await fetch(`${config.gestionUrl}/api/usuarios/completo`, {
      headers: { Authorization: authorization, Accept: 'application/json' },
      signal: AbortSignal.timeout(config.timeoutMs),
    });
  } catch (error) {
    const fallo = new AppError(503, 'El servicio de gestión de personal no responde');
    fallo.agotado = error?.name === 'TimeoutError'; // ya se esperó el máximo: no reintentar
    throw fallo;
  }
  if (r.status === 401) throw new AppError(401, 'Token inválido o expirado');
  if (!r.ok) throw new AppError(502, `El servicio de gestión de personal respondió con error (${r.status})`);
  const invalida = () => new AppError(502, 'Respuesta inválida del servicio de gestión de personal');
  let personas;
  try {
    personas = await r.json();
  } catch {
    throw invalida();
  }
  const completa = (p) => p && Array.isArray(p.telefonos) && Array.isArray(p.perfiles) && typeof p.fecha_nacimiento === 'string';
  if (!Array.isArray(personas) || !personas.every(completa)) throw invalida(); // nunca un PDF incompleto
  return personas;
}
