// Capa de acceso a datos (patron Repository). Todas las consultas van parametrizadas.
import { getDb } from '../db.js';
import { verifyPassword } from '../services/crypto.util.js';

const sql = getDb();

// Encapsulamiento: campos privados, setters que validan y hash que nunca se serializa.
export class Usuario {
  #id; #nombre; #correo; #verificado; #passwordHash;
  constructor(row) {
    this.#id = row.id;
    this.nombre = row.nombre;
    this.correo = row.correo;
    this.verificado = row.verificado;
    this.#passwordHash = row.password_hash;
  }
  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(v) {
    if (typeof v !== 'string' || !v.trim()) throw new TypeError('Nombre de cuenta inválido');
    this.#nombre = v.trim();
  }
  get correo() { return this.#correo; }
  set correo(v) {
    if (typeof v !== 'string' || !v.includes('@')) throw new TypeError('Correo de cuenta inválido');
    this.#correo = v.trim().toLowerCase();
  }
  get verificado() { return this.#verificado; }
  set verificado(v) {
    if (typeof v !== 'boolean') throw new TypeError('verificado debe ser booleano');
    this.#verificado = v;
  }
  puedeUsarPassword() { return Boolean(this.#passwordHash); }
  passwordCoincide(plain) { return this.#passwordHash ? verifyPassword(plain, this.#passwordHash) : false; }
  toJSON() { return { id: this.id, nombre: this.nombre, correo: this.correo, verificado: this.verificado }; }
}

const wrap = (rows) => (rows[0] ? new Usuario(rows[0]) : null);

export const Usuarios = {
  async porCorreo(correo) { return wrap(await sql`select * from authentication.usuarios where correo = ${correo}`); },
  async porId(id) { return wrap(await sql`select * from authentication.usuarios where id = ${id}`); },
  async crear({ nombre, correo, passwordHash = null, verificado = false }) {
    return wrap(await sql`insert into authentication.usuarios (nombre, correo, password_hash, verificado)
                          values (${nombre}, ${correo}, ${passwordHash}, ${verificado}) returning *`);
  },
  async marcarVerificado(id) { await sql`update authentication.usuarios set verificado = true where id = ${id}`; },
  // Cuenta no verificada reclamada por OAuth: se anula la clave para que nadie la use
  async anularPasswordYVerificar(id) {
    await sql`update authentication.usuarios set password_hash = null, verificado = true where id = ${id}`;
    await sql`update authentication.verificaciones set usado = true where usuario_id = ${id}`;
  },
};

export const Verificaciones = {
  async invalidarPrevias(usuarioId) {
    await sql`update authentication.verificaciones set usado = true where usuario_id = ${usuarioId} and not usado`;
  },
  async crearVarias(filas) {
    await sql`insert into authentication.verificaciones ${sql(filas, 'usuario_id', 'tipo', 'hash', 'expira')}`;
  },
  async activaCodigo(usuarioId) {
    const r = await sql`select * from authentication.verificaciones
      where usuario_id = ${usuarioId} and tipo = 'codigo' and not usado and expira > now()
      order by expira desc limit 1`;
    return r[0] ?? null;
  },
  // Atómico: aunque lleguen peticiones a la vez, no se superan los intentos permitidos
  async reservarIntento(id, maximo) {
    const r = await sql`update authentication.verificaciones set intentos = intentos + 1
      where id = ${id} and not usado and intentos < ${maximo} returning id`;
    return r.length === 1;
  },
  async consumir(id) { await sql`update authentication.verificaciones set usado = true where id = ${id}`; },
  // Atomico: un enlace solo se puede usar una vez
  async consumirEnlace(hash) {
    const r = await sql`update authentication.verificaciones set usado = true
      where hash = ${hash} and tipo = 'enlace' and not usado and expira > now() returning usuario_id`;
    return r[0]?.usuario_id ?? null;
  },
};

export const Identidades = {
  async buscar(proveedor, proveedorId) {
    const r = await sql`select usuario_id from authentication.identidades
      where proveedor = ${proveedor} and proveedor_id = ${proveedorId}`;
    return r[0]?.usuario_id ?? null;
  },
  async vincular(proveedor, proveedorId, usuarioId) {
    await sql`insert into authentication.identidades (proveedor, proveedor_id, usuario_id)
      values (${proveedor}, ${proveedorId}, ${usuarioId}) on conflict do nothing`;
  },
};

export const OAuthTemporales = {
  async guardarState(state, proveedor) {
    await sql`delete from authentication.oauth_estados where expira < now()`;
    await sql`insert into authentication.oauth_estados (state, proveedor, expira)
      values (${state}, ${proveedor}, now() + interval '10 minutes')`;
  },
  // Un solo uso: se borra al comprobarlo
  async consumirState(state, proveedor) {
    const r = await sql`delete from authentication.oauth_estados
      where state = ${state} and proveedor = ${proveedor} and expira > now() returning state`;
    return r.length === 1;
  },
  async guardarCodigo(hash, usuarioId) {
    await sql`insert into authentication.oauth_codigos (hash, usuario_id, expira)
      values (${hash}, ${usuarioId}, now() + interval '5 minutes')`;
  },
  async consumirCodigo(hash) {
    const r = await sql`update authentication.oauth_codigos set usado = true
      where hash = ${hash} and not usado and expira > now() returning usuario_id`;
    return r[0]?.usuario_id ?? null;
  },
};
