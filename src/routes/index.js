import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { esquemas, params } from '../validators/schemas.js';
import * as u from '../controllers/usuarios.controller.js';
import * as t from '../controllers/telefonos.controller.js';
import * as r from '../controllers/redes.controller.js';
import * as p from '../controllers/perfiles.controller.js';

const id = validate(params.id, 'params');
const porUsuario = validate(params.usuarioId, 'params');

const usuarios = Router();
usuarios.get('/', u.listar);
usuarios.get('/completo', u.completos); // todo junto: lo consume srv-reportes (antes de /:id)
usuarios.get('/:id', id, u.obtener);
usuarios.post('/', validate(esquemas.usuarioCrear), u.crear);
usuarios.put('/:id', id, validate(esquemas.usuarioActualizar), u.actualizar);
usuarios.delete('/:id', id, u.eliminar);

const telefonos = Router();
telefonos.get('/', t.listar);
telefonos.get('/usuario/:usuarioId', porUsuario, t.porUsuario);
telefonos.post('/', validate(esquemas.telefonoCrear), t.crear);
telefonos.put('/:id', id, validate(esquemas.telefonoActualizar), t.actualizar);
telefonos.delete('/:id', id, t.eliminar);

const redes = Router();
redes.get('/', r.listar);
redes.post('/', validate(esquemas.redCrear), r.crear);
redes.put('/:id', id, validate(esquemas.redActualizar), r.actualizar);
redes.delete('/:id', id, r.eliminar);

const perfiles = Router();
perfiles.get('/', p.listar);
perfiles.get('/usuario/:usuarioId', porUsuario, p.porUsuario);
perfiles.post('/', validate(esquemas.perfilCrear), p.crear);
const redUsuario = validate(params.redUsuario, 'params');
perfiles.put('/:redSocialId/:usuarioId', redUsuario, validate(esquemas.perfilActualizar), p.actualizar);
perfiles.delete('/:redSocialId/:usuarioId', redUsuario, p.eliminar);

const api = Router();
api.use('/usuarios', usuarios);
api.use('/telefonos', telefonos);
api.use('/redes-sociales', redes);
api.use('/perfiles-sociales', perfiles);
export default api;
