# Changelog

Todos los cambios notables del proyecto se documentan en este archivo siguiendo [Semantic Versioning](https://semver.org/lang/es/).

## [0.2.0] - 2026-11-29

### Agregado (Evelyn)
- **Esquema MySQL 8 (`database/01_schema.sql` · T06):** Creación de las 8 entidades relacionales (`usuarios`, `categorias`, `incidentes`, `articulos_conocimiento`, `consultas_ia`, `respuestas_ia`, `fuentes_respuesta`, `calificaciones`) con `FOREIGN KEY`, `UNIQUE`, `CHECK` de coherencia e índices analíticos.
- **Infraestructura Docker Compose (`docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` · T11, T25, T35):** Orquestación de los 5 contenedores (`mysql`, `qdrant`, `n8n`, `backend`, `frontend`).
- **Núcleo Express ESM (`backend/src/` · T09):** Configuración de entorno y pool MySQL con soporte SSL para Aiven y transacciones ACID, manejo centralizado de errores (`AppError`, `errorHandler`), Swagger UI interactivo en `/api/docs` y entrada serverless para Vercel (`src/index.js`, `vercel.json`).
- **Catálogos e Incidentes RF01 (`T14`, `T15`):** `GET /api/categorias`, `GET /api/usuarios`, `GET /api/incidentes` (filtros y paginación), `GET /api/incidentes/:id`, `POST /api/incidentes` y `PATCH /api/incidentes/:id/estado` con coherencia automática en `fecha_resolucion`.
- **Cliente n8n, Orquestador RAG e Historial RF03–RF05 / RF08 (`T18`, `T28`, `T29`):** `clients/n8n.client.js` con timeout `AbortController` y cabecera secreta; `POST /api/articulos/reindexar`; `POST /api/incidentes/:id/asistencia` con bloqueo previo de descripciones vacías (Prueba 7), doble validación de fuentes activas/verificadas en MySQL y persistencia transaccional; `GET /api/incidentes/:id/consultas`, `GET /api/consultas/:id` y `POST /api/respuestas/:id/calificacion`.
- **Analítica SQL RF06 (`T22`, `T30`):** Scripts SQL ejecutables en Workbench (`ind1`, `ind2`, `ind4`, `ind7`) y endpoints `/api/analitica/resumen`, `/por-periodo`, `/por-categoria`, `/tasa-resolucion` y `/por-prioridad`.
- **Pruebas, Colecciones y Diagramas (`T37`, `T43`):** Suite automatizada `node:test` (`backend/tests/api.test.js`), colecciones **Bruno** (`bruno/`) y **Postman** (`docs/postman/`), y diagramas `arquitectura.png` + `er.png` (`docs/diagramas/`).

## [0.1.0] - 2026-11-28

### Agregado
- Creación y configuración de los repositorios `gestion-incidentes-ti-backend` y `gestion-incidentes-ti-frontend`.
- Contratos REST (`docs/CONTRATOS_API.md`, `openapi.yaml`) y contratos de webhooks n8n (`docs/CONTRATOS_N8N.md`).
- Estructura base por capas con propiedad definida por archivo (`docs/ESTRUCTURA.md`, `.github/CODEOWNERS`) y plan de despliegue (`docs/DESPLIEGUE.md`).
