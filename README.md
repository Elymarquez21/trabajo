# srv-gestion

CRUD de personas (`/api/usuarios`), teléfonos, redes sociales y perfiles sociales. Todos los endpoints exigen `Authorization: Bearer <token>`; este servicio solo verifica el JWT.

`cp .env.example .env` → completar → ejecutar `sql/02_personal_management.sql` (rama `main`) en Supabase → `npm install` → `npm start` (puerto 3000).

Reglas: borrado lógico (`estado = 0`), edad calculada en el servidor, tipos de teléfono `Celular|Fijo|Trabajo|Otro`, `409` por perfil repetido en la misma red y por eliminar una red con perfiles. Validaciones en `src/validators/schemas.js`.

Patrones: Chain of Responsibility (`patterns/cadena.js`, `services/validaciones.js`), Repository (`models/`), Singleton (`db.js`, `logger.js`).
