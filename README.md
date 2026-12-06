# srv-reportes

Genera `GET /api/reportes/personas` (PDF, protegido con token). No se conecta a la base de datos: pide las personas a `srv-gestion` por HTTPS (`GET /api/usuarios/completo`) reenviando el token.

**Paquete npm elegido para el PDF: `pdfkit`**, declarado en `dependencies`. Comando de instalación:

```bash
npm install pdfkit
```

## Uso
`cp .env.example .env` → completar → `npm install` → `npm start` (puerto 3002).
Variables: `JWT_SECRET` (el mismo de autenticación), `GESTION_URL` (https en producción), `CORS_ORIGINS`, `TZ_NEGOCIO`, `GESTION_TIMEOUT_MS`.

Respuestas: `200` PDF (`reporte_personas_AAAA-MM-DD.pdf`) · `401` sin token válido · `503` gestión no responde · `502` gestión con error · siempre JSON `{ "error", "detalles": [] }` en errores.

Patrones: Facade (`services/reporte.facade.js`), Decorator (`services/decoradores.js`), Singleton (`logger.js`). Tabla completa en el README de la raíz del repositorio.
