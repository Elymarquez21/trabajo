// Repository: todo el SQL de "usuario" vive aquí, siempre con parámetros.
import { getDb } from '../db.js';

const sql = getDb();
const COLUMNAS = () => sql`id, nombre, apellido, fecha_nacimiento::text as fecha_nacimiento, ciudad, estado`;
const EDITABLES = ['nombre', 'apellido', 'fecha_nacimiento', 'ciudad'];

export const Usuarios = {
  listarActivos: () => sql`select ${COLUMNAS()} from personal_management.usuario
                           where estado = 1 order by apellido, nombre`,
  async porIdActivo(id) {
    return (await sql`select ${COLUMNAS()} from personal_management.usuario where id = ${id} and estado = 1`)[0] ?? null;
  },
  async crear(d) {
    return (await sql`insert into personal_management.usuario ${sql(d, ...EDITABLES)} returning ${COLUMNAS()}`)[0];
  },
  async actualizar(id, d) {
    const cols = EDITABLES.filter((c) => d[c] !== undefined);
    return (await sql`update personal_management.usuario set ${sql(d, ...cols)}
                      where id = ${id} and estado = 1 returning ${COLUMNAS()}`)[0] ?? null;
  },
  // Borrado lógico
  async desactivar(id) {
    return (await sql`update personal_management.usuario set estado = 0
                      where id = ${id} and estado = 1 returning id`)[0] ?? null;
  },
  // Personas activas con sus teléfonos y perfiles (para GET /:id y para el reporte)
  completos(id) {
    return sql`
      select u.id, u.nombre, u.apellido, u.fecha_nacimiento::text as fecha_nacimiento, u.ciudad, u.estado,
        coalesce((select json_agg(json_build_object('id', t.id, 'numero', t.numero, 'tipo', t.tipo, 'activo', t.activo) order by t.id)
                  from personal_management.telefono t where t.usuario_id = u.id), '[]'::json) as telefonos,
        coalesce((select json_agg(json_build_object('id', p.id, 'red_social_id', r.id, 'red_social', r.nombre, 'url_perfil', p.url_perfil) order by p.id)
                  from personal_management.perfil_social p
                  join personal_management.red_social r on r.id = p.red_social_id
                  where p.usuario_id = u.id), '[]'::json) as perfiles
      from personal_management.usuario u
      where u.estado = 1 ${id === undefined ? sql`` : sql`and u.id = ${id}`}
      order by u.apellido, u.nombre`;
  },
};
