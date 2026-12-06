import { AppError } from '../errors.js';
import { config } from '../config.js';
import { Usuarios, OAuthTemporales } from '../models/auth.model.js';
import { randomToken, sha256 } from './crypto.util.js';
import { firmarJwt } from './token.service.js';
import { crearEstrategia } from '../strategies/index.js';

export const iniciar = (nombre) => crearEstrategia(nombre).urlAutorizacion();

// Devuelve la URL de la app con un código de un solo uso (el JWT nunca viaja en la URL)
export async function callback(nombre, query) {
  const usuario = await crearEstrategia(nombre).autenticar(query);
  const codigo = randomToken(24);
  await OAuthTemporales.guardarCodigo(sha256(codigo), usuario.id);
  const base = config.appRedirectUrl;
  return `${base}${base.includes('?') ? '&' : '?'}codigo=${codigo}`;
}

export async function canjearCodigo(codigo) {
  const usuarioId = await OAuthTemporales.consumirCodigo(sha256(codigo));
  if (!usuarioId) throw new AppError(401, 'Código inválido, usado o vencido');
  const usuario = await Usuarios.porId(usuarioId);
  return { token: firmarJwt(usuario), usuario };
}
