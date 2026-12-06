import * as s from '../services/telefono.service.js';

export const listar = async (_req, res, next) => {
  try {
    res.json(await s.listar());
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const porUsuario = async (req, res, next) => {
  try {
    res.json(await s.porUsuario(req.valid.params.usuarioId));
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
    res.json({ mensaje: 'Teléfono eliminado' });
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
