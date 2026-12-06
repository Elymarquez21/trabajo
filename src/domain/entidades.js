// Clases del dominio: campos privados (#) y acceso solo por getters y setters que validan.
// Las reglas son las mismas que usa la validación HTTP (validators/schemas.js).
import { reglas } from '../validators/schemas.js';
import { AppError } from '../errors.js';
import { calcularEdad } from '../utils/fechas.js';

function validar(campo, regla, valor) {
  const r = regla.safeParse(valor);
  if (!r.success) throw new AppError(400, 'Datos inválidos', [{ campo, mensaje: r.error.issues[0].message }]);
  return r.data;
}

export class Persona {
  #id; #nombre; #apellido; #fechaNacimiento; #ciudad; #estado;
  constructor({ id, nombre, apellido, fecha_nacimiento, ciudad, estado = 1 }) {
    this.#id = id;
    this.#estado = estado; // solo lo cambia el borrado lógico, nunca el cliente
    this.nombre = nombre;
    this.apellido = apellido;
    this.fecha_nacimiento = fecha_nacimiento;
    this.ciudad = ciudad;
  }
  get id() { return this.#id; }
  get estado() { return this.#estado; }
  get nombre() { return this.#nombre; }
  set nombre(v) { this.#nombre = validar('nombre', reglas.nombre, v); }
  get apellido() { return this.#apellido; }
  set apellido(v) { this.#apellido = validar('apellido', reglas.apellido, v); }
  get fecha_nacimiento() { return this.#fechaNacimiento; }
  set fecha_nacimiento(v) { this.#fechaNacimiento = validar('fecha_nacimiento', reglas.fechaNacimiento, v); }
  get ciudad() { return this.#ciudad; }
  set ciudad(v) { this.#ciudad = validar('ciudad', reglas.ciudad, v); }
  get edad() { return calcularEdad(this.#fechaNacimiento); } // calculada, sin setter
  toJSON() {
    return { id: this.id, nombre: this.nombre, apellido: this.apellido, fecha_nacimiento: this.fecha_nacimiento,
      ciudad: this.ciudad, estado: this.estado, edad: this.edad };
  }
}

export class Telefono {
  #id; #usuarioId; #numero; #tipo; #activo;
  constructor({ id, usuario_id, numero, tipo, activo = true }) {
    this.#id = id;
    this.#usuarioId = validar('usuario_id', reglas.id, usuario_id);
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
  }
  get id() { return this.#id; }
  get usuario_id() { return this.#usuarioId; }
  get numero() { return this.#numero; }
  set numero(v) { this.#numero = validar('numero', reglas.numero, v); }
  get tipo() { return this.#tipo; }
  set tipo(v) { this.#tipo = validar('tipo', reglas.tipo, v); }
  get activo() { return this.#activo; }
  set activo(v) { this.#activo = validar('activo', reglas.activo, v); }
  toJSON() { return { id: this.id, usuario_id: this.usuario_id, numero: this.numero, tipo: this.tipo, activo: this.activo }; }
}

export class RedSocial {
  #id; #nombre;
  constructor({ id, nombre }) { this.#id = id; this.nombre = nombre; }
  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(v) { this.#nombre = validar('nombre', reglas.red, v); }
  toJSON() { return { id: this.id, nombre: this.nombre }; }
}

export class PerfilSocial {
  #id; #usuarioId; #redSocialId; #url;
  constructor({ id, usuario_id, red_social_id, url_perfil }) {
    this.#id = id;
    this.#usuarioId = validar('usuario_id', reglas.id, usuario_id);
    this.red_social_id = red_social_id;
    this.url_perfil = url_perfil;
  }
  get id() { return this.#id; }
  get usuario_id() { return this.#usuarioId; }
  get red_social_id() { return this.#redSocialId; }
  set red_social_id(v) { this.#redSocialId = validar('red_social_id', reglas.id, v); }
  get url_perfil() { return this.#url; }
  set url_perfil(v) { this.#url = validar('url_perfil', reglas.url, v); }
  toJSON() { return { id: this.id, usuario_id: this.usuario_id, red_social_id: this.red_social_id, url_perfil: this.url_perfil }; }
}

// Aplica a la entidad solo los campos enviados (cada uno pasa por su setter)
export function aplicarCambios(entidad, cambios) {
  for (const [campo, valor] of Object.entries(cambios)) if (valor !== undefined) entidad[campo] = valor;
  return entidad;
}
