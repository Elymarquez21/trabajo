import * as auth from '../services/auth.service.js';
import * as oauth from '../services/oauth.service.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const registro = async (req, res, next) => {
  try {
    res.status(201).json(await auth.registrar(req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const verificarCodigo = async (req, res, next) => {
  try {
    res.json(await auth.verificarCodigo(req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const verificarEnlace = async (req, res, next) => {
  try {
    res.json(await auth.verificarEnlace(req.valid.query.token));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const reenviar = async (req, res, next) => {
  try {
    res.json(await auth.reenviar(req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const login = async (req, res, next) => {
  try {
    res.json(await auth.login(req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const perfil = async (req, res, next) => {
  try {
    res.json(await auth.perfil(req.usuario.sub));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};

export const oauthInicio = (nombre) => async (_req, res, next) => {
  try {
    res.redirect(await oauth.iniciar(nombre));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const oauthCallback = (nombre) => async (req, res, next) => {
  try {
    res.redirect(await oauth.callback(nombre, req.query));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const oauthToken = async (req, res, next) => {
  try {
    res.json(await oauth.canjearCodigo(req.valid.body.codigo));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};

// Pagina de prueba: muestra el codigo recibido para probarlo sin la app movil
export const oauthResultado = (req, res) => {
  res.type('html').send(`<!doctype html><meta charset="utf-8"><title>Codigo OAuth</title>
<h1>Codigo recibido</h1><p>Envielo a <code>POST /api/auth/oauth/token</code> con <code>{"codigo": "..."}</code>:</p>
<pre>${esc(req.valid.query.codigo)}</pre>`);
};
