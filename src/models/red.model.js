import { getDb } from '../db.js';

const sql = getDb();

export const Redes = {
  listar: () => sql`select * from personal_management.red_social order by nombre`,
  async porId(id) { return (await sql`select * from personal_management.red_social where id = ${id}`)[0] ?? null; },
  async crear({ nombre }) { return (await sql`insert into personal_management.red_social (nombre) values (${nombre}) returning *`)[0]; },
  async actualizar(id, { nombre }) {
    return (await sql`update personal_management.red_social set nombre = ${nombre} where id = ${id} returning *`)[0] ?? null;
  },
  async eliminar(id) { return (await sql`delete from personal_management.red_social where id = ${id} returning id`)[0] ?? null; },
  async contarPerfiles(id) {
    return (await sql`select count(*)::int as n from personal_management.perfil_social where red_social_id = ${id}`)[0].n;
  },
};
