import { AppError } from '../errors.js';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { Usuarios, Identidades, OAuthTemporales } from '../models/auth.model.js';
import { randomToken } from '../services/crypto.util.js';
import { adaptarGoogle, adaptarFacebook } from '../adapters/perfil.adapter.js';

// Patrón Strategy (2/3 y 3/3): Google y Facebook comparten el flujo Authorization Code
// y solo cambian en las URLs, el intercambio del código y el adaptador del perfil.
class OAuthStrategy {
  // Toda llamada al proveedor: con límite de tiempo y errores traducidos
  async pedirJson(url, opciones = {}) {
    let r;
    try {
      r = await fetch(url, { ...opciones, signal: AbortSignal.timeout(10_000) });
    } catch (error) {
      logger.error(`${this.nombre} no responde`, error?.message);
      throw new AppError(503, `El proveedor ${this.nombre} no responde`);
    }
    if (!r.ok) throw new AppError(502, `El proveedor ${this.nombre} rechazó la solicitud`);
    try {
      return await r.json();
    } catch {
      throw new AppError(502, `El proveedor ${this.nombre} envió una respuesta inválida`);
    }
  }

  constructor(nombre, credenciales) {
    this.nombre = nombre;
    this.credenciales = credenciales;
  }

  get redirectUri() { return `${config.publicUrl}/api/auth/${this.nombre}/callback`; }

  #verificarConfigurado() {
    if (!this.credenciales.clientId || !this.credenciales.clientSecret) {
      throw new AppError(503, `El proveedor ${this.nombre} no está configurado`);
    }
  }

  async urlAutorizacion() {
    this.#verificarConfigurado();
    const state = randomToken(16);
    await OAuthTemporales.guardarState(state, this.nombre);
    const q = new URLSearchParams({ client_id: this.credenciales.clientId, redirect_uri: this.redirectUri,
      response_type: 'code', scope: this.scope, state });
    return `${this.authUrl}?${q}`;
  }

  async autenticar({ code, state, error }) {
    this.#verificarConfigurado();
    if (error || typeof code !== 'string' || !code) {
      throw new AppError(400, 'El inicio de sesión fue cancelado o denegado por la persona');
    }
    if (typeof state !== 'string' || !(await OAuthTemporales.consumirState(state, this.nombre))) {
      throw new AppError(400, 'Parámetro state inválido o vencido');
    }
    const perfil = this.adaptar(await this.obtenerPerfilBruto(code));
    if (!perfil.correo) {
      throw new AppError(400, `${this.nombre} no entregó un correo. Autorice el acceso al correo e intente de nuevo.`);
    }
    return this.#resolverCuenta(perfil);
  }

  // Una sola cuenta por correo; si estaba sin verificar se anula su contraseña.
  async #resolverCuenta(perfil) {
    const existente = await Identidades.buscar(this.nombre, perfil.id);
    if (existente) return Usuarios.porId(existente);
    let usuario = await Usuarios.porCorreo(perfil.correo);
    if (usuario) {
      if (!usuario.verificado) await Usuarios.anularPasswordYVerificar(usuario.id);
    } else {
      usuario = await Usuarios.crear({ nombre: (perfil.nombre || perfil.correo).slice(0, 100), correo: perfil.correo, verificado: true });
    }
    await Identidades.vincular(this.nombre, perfil.id, usuario.id);
    return Usuarios.porId(usuario.id);
  }
}

export class GoogleStrategy extends OAuthStrategy {
  authUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  scope = 'openid email profile';
  adaptar = adaptarGoogle;
  constructor() { super('google', config.google); }

  async obtenerPerfilBruto(code) {
    const { access_token } = await this.pedirJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: this.credenciales.clientId,
        client_secret: this.credenciales.clientSecret, redirect_uri: this.redirectUri, grant_type: 'authorization_code' }),
    });
    return this.pedirJson('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${access_token}` } });
  }
}

export class FacebookStrategy extends OAuthStrategy {
  authUrl = 'https://www.facebook.com/v19.0/dialog/oauth';
  scope = 'email,public_profile';
  adaptar = adaptarFacebook;
  constructor() { super('facebook', config.facebook); }

  async obtenerPerfilBruto(code) {
    const q = new URLSearchParams({ client_id: this.credenciales.clientId, client_secret: this.credenciales.clientSecret,
      redirect_uri: this.redirectUri, code });
    const { access_token } = await this.pedirJson(`https://graph.facebook.com/v19.0/oauth/access_token?${q}`);
    return this.pedirJson(`https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(access_token)}`);
  }
}
