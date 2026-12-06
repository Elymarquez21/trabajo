# srv-autenticacion

Registro con verificación por correo (EmailJS), login con correo, y OAuth 2.0 con Google y Facebook (Authorization Code manejado por el backend). Los tres métodos entregan el mismo JWT HS256.

`cp .env.example .env` → completar → ejecutar `sql/01_authentication.sql` (rama `main`) en Supabase → `npm install` → `npm start` (puerto 3001).

Patrones: Strategy + Factory Method (`strategies/`), Adapter (`adapters/perfil.adapter.js`), Observer (`events/`), Repository (`models/`), Singleton (`db.js`, `logger.js`). Tabla completa y endpoints en el README de la raíz del repositorio.
