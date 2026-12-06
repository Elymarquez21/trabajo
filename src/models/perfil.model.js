import { getDb } from '../db.js';

const sql = getDb();
const EDITABLES = ['usuario_id', 'red_social_id', 'url_perfil'];
const CON_RED = () => sql`p.id, p.usuario_id, p.red_social_id, r.nombre as red_social, p.url_perfil`;

export const Perfiles = {
  listar: () => sql`select ${CON_RED()} from personal_management.perfil_social p
                    join personal_management.red_social r on r.id = p.red_social_id
                    join personal_management.usuario u on u.id = p.usuario_id
                    where u.estado = 1 order by p.id`,
  porUsuario: (usuarioId) => sql`select ${CON_RED()} from personal_management.perfil_social p
                    join personal_management.red_social r on r.id = p.red_social_id
                    where p.usuario_id = ${usuarioId} order by p.id`,
  async buscar(usuarioId, redSocialId) {
    return (await sql`select * from personal_management.perfil_social
                      where usuario_id = ${usuarioId} and red_social_id = ${redSocialId}`)[0] ?? null;
  },
  async crear(d) { return (await sql`insert into personal_management.perfil_social ${sql(d, ...EDITABLES.filter((c) => d[c] !== undefined))} returning *`)[0]; },
  async actualizar(id, d) {
    const cols = EDITABLES.filter((c) => d[c] !== undefined);
    return (await sql`update personal_management.perfil_social set ${sql(d, ...cols)} where id = ${id} returning *`)[0] ?? null;
  },
  async eliminarPorUsuarioRed(usuarioId, redSocialId) {
    return (await sql`delete from personal_management.perfil_social
                      where usuario_id = ${usuarioId} and red_social_id = ${redSocialId} returning id`)[0] ?? null;
  },
};
