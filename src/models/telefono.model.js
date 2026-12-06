import { getDb } from '../db.js';

const sql = getDb();
const EDITABLES = ['usuario_id', 'numero', 'tipo', 'activo'];

export const Telefonos = {
  listar: () => sql`select t.* from personal_management.telefono t
                    join personal_management.usuario u on u.id = t.usuario_id
                    where u.estado = 1 order by t.id`,
  porUsuario: (usuarioId) => sql`select * from personal_management.telefono where usuario_id = ${usuarioId} order by id`,
  async porId(id) { return (await sql`select * from personal_management.telefono where id = ${id}`)[0] ?? null; },
  async crear(d) { return (await sql`insert into personal_management.telefono ${sql(d, ...EDITABLES.filter((c) => d[c] !== undefined))} returning *`)[0]; },
  async actualizar(id, d) {
    const cols = EDITABLES.filter((c) => d[c] !== undefined);
    return (await sql`update personal_management.telefono set ${sql(d, ...cols)} where id = ${id} returning *`)[0] ?? null;
  },
  async eliminar(id) { return (await sql`delete from personal_management.telefono where id = ${id} returning id`)[0] ?? null; },
};
