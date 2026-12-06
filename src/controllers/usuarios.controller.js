import * as s from '../services/usuario.service.js';

export const listar = async (_req, res, next) => {
  try {
    res.json(await s.listar());
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const completos = async (_req, res, next) => {
  try {
    res.json(await s.completos());
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const obtener = async (req, res, next) => {
  try {
    res.json(await s.obtener(req.valid.params.id));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const crear = async (req, res, next) => {
  try {
    res.status(201).json(await s.crear(req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const actualizar = async (req, res, next) => {
  try {
    res.json(await s.actualizar(req.valid.params.id, req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const eliminar = async (req, res, next) => {
  try {
    await s.eliminar(req.valid.params.id);
    res.json({ mensaje: 'Usuario desactivado' });
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
