import * as s from '../services/perfil.service.js';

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
    res.json(await s.actualizar(req.valid.params.redSocialId, req.valid.params.usuarioId, req.valid.body));
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
export const eliminar = async (req, res, next) => {
  try {
    const { usuarioId, redSocialId } = req.valid.params;
    await s.eliminar(redSocialId, usuarioId);
    res.json({ mensaje: 'Perfil social eliminado' });
  } catch (error) {
    next(error); // lo traduce el manejador central
  }
};
