# Backend de gestión de personal (microservicios)

Node.js ≥ 20.12 · Express 5 · ES Modules · Supabase (solo PostgreSQL, paquete `postgres`, sin Supabase Auth) · JWT HS256 · EmailJS · OAuth 2.0 (Google/Facebook) · PDF con **pdfkit**.

| Microservicio | Carpeta / rama | Puerto local | Datos |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | esquema `authentication` |
| Gestión de personal | `srv-gestion` | 3000 | esquema `personal_management` |
| Reportes | `srv-reportes` | 3002 | sin base propia (consulta a gestión por HTTPS) |

Cada carpeta es un proyecto independiente (su `package.json`, su `.env`, su `npm start`) con capas `routes → middleware → controllers → services → models`.
**Las cuentas que inician sesión (`authentication.usuarios`) son distintas de las personas registradas (`personal_management.usuario`).**

## Paquete npm para el PDF
Se eligió **pdfkit**, declarado en `dependencies` de `srv-reportes/package.json`. Se instala con:
```bash
cd srv-reportes && npm install pdfkit
```

## Puesta en marcha
1. En el SQL Editor de Supabase ejecute `sql/01_authentication.sql` y `sql/02_personal_management.sql` (rama `main`).
2. En cada servicio: `cp .env.example .env`, complete los valores, `npm install`, `npm start`.
3. `JWT_SECRET` debe ser **idéntico** en los tres servicios (autenticación firma; los otros dos solo verifican).
4. EmailJS: cree servicio y plantilla (*To email* = `{{to_email}}`; en el cuerpo `{{codigo}}` y `{{enlace}}`) y active *Allow EmailJS API for non-browser applications* (Account → Security).
5. Google y Facebook: registre como redirect URI `<PUBLIC_URL>/api/auth/google/callback` y `<PUBLIC_URL>/api/auth/facebook/callback`.

### Variables de entorno
| Variable | Servicios | Para qué |
|---|---|---|
| `PORT` | todos | Puerto (la plataforma lo inyecta) |
| `DATABASE_URL` | autenticación, gestión | Cadena de conexión de Supabase (pooler) |
| `JWT_SECRET` | todos | Firma/verificación del JWT |
| `JWT_EXPIRES_IN` | autenticación | Duración del token (ej. `1h`) |
| `PUBLIC_URL` | autenticación | Dirección pública del servicio (callbacks y enlace de verificación) |
| `APP_REDIRECT_URL` | autenticación | A dónde vuelve OAuth con `?codigo=`. En la app: enlace profundo (`miapp://auth`); en la revisión: `<PUBLIC_URL>/api/auth/oauth/resultado` |
| `GOOGLE_*`, `FACEBOOK_*`, `EMAILJS_*` | autenticación | Credenciales de proveedores |
| `GESTION_URL` | reportes | Dirección pública de gestión (en producción debe ser `https://`) |
| `CORS_ORIGINS` | todos | Orígenes permitidos separados por coma (`*` = cualquiera) |
| `TZ_NEGOCIO` | gestión, reportes | Zona horaria (por defecto `America/Bogota`) |

## Base de datos y nube
- Un proyecto de Supabase con dos esquemas (`authentication`, `personal_management`); no se crean tablas en `public`.
- `DATABASE_URL`: copie host y usuario (`postgres.[ref-del-proyecto]`) de la ventana *Connect*, con SSL. **Render:** *Session pooler*, puerto 5432. **Vercel:** *Transaction pooler*, puerto 6543 (el código ya usa `prepare: false`).
- `state` de OAuth, códigos de un solo uso e intentos de verificación se guardan en la base, no en memoria. El PDF se genera en memoria y se envía sin guardar archivos.
- Un servicio gratuito de Render suspendido tarda cerca de un minuto en volver: reportes espera hasta 75 s (`GESTION_TIMEOUT_MS`).
- EmailJS gratuito: 200 envíos al mes y 1 petición por segundo. Supabase gratuito pausa el proyecto tras una semana sin actividad.

## Contrato para React Native
- Respuestas JSON (excepto el PDF y las redirecciones de OAuth).
- Sesión con `Authorization: Bearer <token>`; no se usan cookies.
- Error con el mismo formato en los tres servicios: `{ "error": "mensaje", "detalles": [] }` (en `400`, `detalles` es `[{ "campo": "...", "mensaje": "..." }]`).
- Flujo OAuth en la app: abrir `GET /api/auth/google` en el navegador → el backend redirige a `APP_REDIRECT_URL?codigo=...` → la app envía el código a `POST /api/auth/oauth/token` y recibe el JWT (el código es de un solo uso y dura 5 min).
- Colección de Postman: `postman/personal-backend.postman_collection.json` (variables `auth_url`, `gestion_url`, `reportes_url` y `token`; los requests de login y canje de código guardan el token solos).

## Endpoints

### Autenticación (`/api/auth`)
| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /registro` | `correo`, `password`, `nombre` | `201` (envía verificación; `emailEnviado:false` si EmailJS falla) · `409` si el correo existe |
| `POST /verificar` | `correo`, `codigo` | `200` · `400` si es inválido, usado o vencido (máx. 5 intentos) |
| `GET /verificar?token=` | token del enlace | `200` · `400` |
| `POST /reenviar-verificacion` | `correo` | `200` (misma respuesta exista o no) |
| `POST /login` | `correo`, `password` | `200` con `token` · `401` · `403` si no está verificada |
| `GET /google`, `GET /facebook` | — | Redirección al proveedor |
| `GET /google/callback`, `GET /facebook/callback` | — | Redirección a `APP_REDIRECT_URL?codigo=...` · `400` si se cancela, `state` inválido o sin correo |
| `POST /oauth/token` | `codigo` | `200` con `token` · `401` |
| `GET /oauth/resultado?codigo=` | — | Página que muestra el código (para la revisión) |
| `GET /perfil` | Bearer | `200` con los datos de la cuenta |

### Gestión de personal (todos exigen token)
| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` · `GET /api/usuarios/completo` (todas con teléfonos y perfiles) · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` (borrado lógico) |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT /api/perfiles-sociales/:redSocialId/:usuarioId` · `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Reglas de negocio: borrado lógico (`estado = 0`) y listados solo con activas · edad calculada en el servidor · tipos de teléfono `Celular | Fijo | Trabajo | Otro` · segundo perfil de la misma persona en la misma red → `409` · eliminar una red con perfiles → `409`.

### Reportes (exige token)
`GET /api/reportes/personas` → PDF (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`). Sin token `401` · gestión no responde `503` · gestión con error `502` (siempre JSON, nunca un PDF incompleto) · sin personas: PDF que lo indica.

Códigos: referencia inexistente en el cuerpo `400` · registro inexistente en la ruta `404` · base de datos caída `503`. Cada servicio responde en `GET /` que está activo.

## Validación de datos (400 indicando el campo)
| Dato | Regla | Dónde |
|---|---|---|
| Correo | Formato válido, sin espacios y en minúsculas | `srv-autenticacion/src/routes/auth.routes.js` |
| Contraseña | Mínimo 8 caracteres, con mayúscula, minúscula y número | idem |
| Textos (nombre, apellido, ciudad, red) | Obligatorios, sin superar la columna (80 / 80 / 80 / 50) | `srv-gestion/src/validators/schemas.js` |
| Fecha de nacimiento | `AAAA-MM-DD`, fecha real y no futura | idem |
| Teléfono y tipo | 7–15 dígitos (admite `+` inicial); tipo de la lista | idem |
| Direcciones web | Empiezan por `http://` o `https://` | idem |
| Identificadores | Enteros positivos | idem |
| Edad, estado, verificación | Nunca se toman del cliente: los esquemas descartan lo no permitido y el servidor los calcula/decide | idem |

## Patrones de diseño
Todos están implementados en el proyecto y se usan en el flujo real (no hay ejemplos aislados).

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | autenticación · `strategies/correo.strategy.js`, `strategies/oauth.strategy.js` | Tres métodos de ingreso (correo, Google, Facebook) con una misma salida: el `Usuario` autenticado | Agregar un método es agregar una clase; `auth.service` y `oauth.service` no cambian |
| Factory Method | autenticación · `strategies/index.js` | Decidir qué estrategia crear según el método pedido | Un solo lugar conoce las clases concretas; rutas y servicios piden `crearEstrategia('google')` |
| Adapter | autenticación · `adapters/perfil.adapter.js` | Google y Facebook devuelven perfiles con formas distintas | El resto del servicio solo conoce `{ id, correo, nombre }`; además descarta correos que Google marca como no verificados |
| Observer | autenticación · `events/bus.js`, `events/listeners.js` | Al registrar una cuenta hay que enviar el correo y auditar sin acoplar `registrar()` | `registrar()` solo emite `cuenta.registrada`; si EmailJS falla, el registro no se cae y se informa `emailEnviado:false` |
| Singleton | los tres · `db.js`, `logger.js` | Evitar múltiples pools de conexiones y loggers | Supabase limita conexiones; un solo pool y un solo logger por servicio |
| Repository | autenticación y gestión · `models/` | Mezclar SQL con reglas de negocio | Todo el SQL, siempre parametrizado, queda en una capa; los services no escriben SQL |
| Chain of Responsibility | gestión · `patterns/cadena.js`, `services/validaciones.js` | Reglas previas a una operación (usuario activo, red existente, perfil no duplicado, red sin perfiles) | Cada regla vive en un eslabón y cada operación arma su cadena; el primer fallo corta con su `404`/`409` |
| Decorator | reportes · `services/decoradores.js` | Reintentar y medir la llamada a gestión sin ensuciar el cliente HTTP | `conReintentos` y `conTiempo` envuelven `obtenerPersonas`; no se reintenta un `401` |
| Facade | reportes · `services/reporte.facade.js` | El controlador no debe conocer consulta, cálculo de fecha y dibujo | `generarReporte()` oculta los pasos y devuelve el PDF completo en memoria |

## Encapsulamiento y errores
Las clases del dominio usan campos privados (`#`) con getters y setters que validan: `srv-gestion/src/domain/entidades.js` (`Persona`, `Telefono`, `RedSocial`, `PerfilSocial`) y `srv-autenticacion/src/models/auth.model.js` (`Usuario`). Los controladores y las llamadas externas usan `try/catch`; cada servicio traduce los errores en `middleware/error.js`.

## Pruebas rápidas
```bash
curl -X POST $AUTH/api/auth/registro -H 'Content-Type: application/json' \
  -d '{"correo":"ana@correo.com","password":"Clave12345","nombre":"Ana"}'
curl -X POST $AUTH/api/auth/verificar -H 'Content-Type: application/json' -d '{"correo":"ana@correo.com","codigo":"123456"}'
TOKEN=$(curl -s -X POST $AUTH/api/auth/login -H 'Content-Type: application/json' \
  -d '{"correo":"ana@correo.com","password":"Clave12345"}' | jq -r .token)
curl -X POST $GESTION/api/usuarios -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"nombre":"Luis","apellido":"Gómez","fecha_nacimiento":"1990-05-04","ciudad":"Medellín"}'
curl -H "Authorization: Bearer $TOKEN" $REPORTES/api/reportes/personas -o reporte.pdf
```

## Ramas y despliegue (Render o Vercel)
| Rama | Contenido |
|---|---|
| `main` | `README.md`, `sql/`, `postman/`, `evidencias/` (no se despliega) |
| `srv-autenticacion`, `srv-gestion`, `srv-reportes` | solo ese servicio, con `package.json`, `.env.example`, `.gitignore` y `src/` en la raíz |

Las ramas son independientes: no comparten historia ni se fusionan. Se crean desde la carpeta del proyecto (requiere `git` configurado con nombre y correo):
```bash
node crear-ramas.mjs            # crea ../entrega-git con las cuatro ramas
cd ../entrega-git
git remote add origin <URL_DEL_REPO>
git push -u origin main srv-autenticacion srv-gestion srv-reportes
```

- **Render:** un *Web Service* por rama · Build `npm install` · Start `npm start` · `NODE_ENV=production`.
- **Vercel:** un proyecto por servicio; en *Settings → Environments → Production → Branch Tracking* elija su rama y entregue el dominio de producción.
- Variables según cada `.env.example`, con el mismo `JWT_SECRET` en los tres.

Orden: 1) autenticación (copie su URL pública en `PUBLIC_URL`), 2) gestión, 3) reportes (`GESTION_URL=https://…`).
