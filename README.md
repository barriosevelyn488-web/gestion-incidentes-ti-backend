# Plataforma de Gestión de Incidentes TI con Analítica de Datos y Asistente RAG

> Proyecto Campuslands · Ruta Node.js · Entrega: martes 01/12/2026
> Equipo: **Allison** (Frontend) · **Evelyn** (Backend Express, seguridad, orquestación y despliegue) · **Majo** (n8n + Qdrant + IA, RF02 y analítica 3/5/6)

Consola web de mesa de ayuda (soporte TI) para registrar incidentes, analizar su historial con **SQL real** y sugerir soluciones con **IA fundamentada** (embeddings + búsqueda semántica + RAG) usando únicamente artículos **verificados** de la base de conocimiento. Tiene dos portales según el rol: **Soporte TI (ADMIN)** y **Usuario solicitante (USUARIO)**.

## En línea

Desplegado en el servidor propio del equipo (Cloudflare + Tailscale). Cada fusión a `main` se publica sola con un runner de GitHub Actions.

| Qué | Link |
|---|---|
| **Aplicación** | https://incidentes-ti.pamcing.me |
| API (backend) | https://incidentes-ti.pamcing.me/api |
| Salud del API y de la base | https://incidentes-ti.pamcing.me/api/health |
| Swagger UI | https://incidentes-ti.pamcing.me/api/docs/ |

**Cuentas de demostración.** Las contraseñas se entregan al docente de forma privada y no se publican en el repositorio.

| Rol | Correo | Qué puede hacer |
|---|---|---|
| ADMIN (Soporte TI) | `ana.lopez@empresa.test` | Radar de todos los tickets, tablero kanban (En revisión · Demorado · Resuelto), comentarios de soporte, gestión de usuarios, base de conocimiento, reindexar y analítica |
| USUARIO (Contabilidad) | `diana.morales@empresa.test` | Registrar tickets, ver su radar, enviarlos a soporte, editarlos o borrarlos, chat con el asistente RAG, historial de asistencias y analítica de solo lectura |

> n8n y Qdrant corren en el mismo servidor, junto con el backend y la base de datos (ver [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md)). Si n8n no responde, la consulta queda guardada con estado `Error` y el resto de la aplicación sigue funcionando.

---

## 1. Adaptaciones aprobadas respecto al documento original

| Documento original | Implementación del equipo | Motivo |
|---|---|---|
| Spring Boot + JPA | **Node.js + Express 5 (JavaScript ESM)** + `mysql2/promise` con **SQL puro parametrizado** | Ruta Node.js de Campuslands |
| PostgreSQL o MySQL | **MySQL 8** (Docker en local y en el servidor propio) | Permitido por el documento; el equipo lo domina con Workbench |
| OpenRouter | **Google Gemini** para embeddings (`gemini-embedding-2`, 768 dimensiones) y **OpenAI** (`gpt-4.1-mini`) para redactar la respuesta | Indicación del trainer; el chat gratuito de Gemini se limitaba a 20 solicitudes por día (ver [docs/CONTRATOS_N8N.md](docs/CONTRATOS_N8N.md)) |
| Swagger o Postman | **Swagger UI** en `/api/docs` + colecciones **Bruno** y **Postman** | Las tres herramientas vistas en clase |
| Sin autenticación | **Login con JWT en cookie httpOnly** y roles ADMIN / USUARIO, controlado por `AUTH_ENABLED` | Calidad extra: separa el portal de soporte del autoservicio |

Todo lo demás se conserva: frontend HTML/CSS/JS, Qdrant, n8n, RAG, analítica SQL + Chart.js y Docker Compose.

## 2. Arquitectura

```mermaid
flowchart TD
    U["Navegador"] --> FE["Frontend · HTML + CSS + JS + Chart.js (Caddy / nginx :8080)"]
    FE -->|"REST JSON /api + cookie de sesión"| BE["Backend · Node.js + Express 5 (Docker / :3000)"]
    BE -->|"SQL parametrizado (mysql2)"| DB[("MySQL 8 · Docker / :3307")]
    BE -->|"Webhooks + x-webhook-secret"| N8N["n8n (Docker / :5678) · Flujo 1 indexación · Flujo 2 RAG"]
    N8N -->|"embeddings 768"| GEM["Google Gemini API"]
    N8N -->|"redacción con citas"| OAI["OpenAI API"]
    N8N -->|"upsert / search / delete"| QD[("Qdrant · kb_articulos · 768 · Cosine")]
```

**Regla de oro:** el frontend **solo** habla con Express. Nunca llama a n8n, Qdrant, Gemini ni OpenAI.

En producción, Caddy sirve el frontend y reenvía `/api/*` al backend, así la cookie de sesión viaja en el mismo dominio.

Diagramas: [arquitectura](docs/diagramas/arquitectura.png) · [entidad-relación](docs/diagramas/er.png) · [modelo EER estilo Workbench con columnas, tipos y llaves](docs/diagramas/er_workbench.png) (fuentes `.mmd` en la misma carpeta) · secuencias del asistente, la indexación y el login, y ciclo de vida del ticket en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## 3. Seguridad

| Capa | Implementación |
|---|---|
| Autenticación | `POST /api/auth/login` firma un JWT **HS256** (8 h) y lo deja en la cookie `token` (`httpOnly`, `sameSite=lax`, `secure` en producción). También acepta `Authorization: Bearer`. Contraseñas con `bcryptjs` (costo 10). Login y registro limitados a 10 intentos fallidos por IP cada 15 min. Una cuenta desactivada recibe `403 ACCOUNT_DISABLED`. |
| Autorización | `requireAuth` (401) y `requireAdmin` (403). USUARIO solo ve, edita y consulta sus tickets y solo puede enviarlos a soporte; ADMIN mueve el kanban y gestiona usuarios (`/api/admin/*`). Con `AUTH_ENABLED=false` la app funciona en modo abierto (se avisa al arrancar en producción). |
| Entrada | `express-validator` en cada ruta; descripción vacía nunca llega a n8n (prueba P07). |
| Base de datos | Consultas 100 % parametrizadas con `?`; MySQL queda dentro de la red de Docker, sin puerto público. |
| HTTP | `helmet`, CORS por lista blanca (`CORS_ORIGIN`, con credenciales) y `express-rate-limit` (por IP cada 15 min: 1000 solicitudes en `/api`, 60 en el asistente y 30 intentos fallidos de login; se ajustan con `RATE_LIMIT_API_MAX`, `RATE_LIMIT_ASISTENCIA_MAX` y `RATE_LIMIT_LOGIN_MAX`). |
| Secretos | Solo en variables de entorno (`.env` del servidor, ignorado por Git). En producción el backend **no arranca** si falta `JWT_SECRET` o es el de ejemplo. n8n valida la cabecera secreta de los webhooks. `package-lock.json` se versiona para instalaciones reproducibles (`npm ci`). |

## 4. Requerimientos → dónde se implementan

| RF | Descripción | Backend | Frontend | n8n |
|---|---|---|---|---|
| RF01 | Gestión de incidentes | `*/incidentes`, `models/incidente` (Evelyn) | `pages/incidentes.html`, `incidente.html`, `mis-tickets.html` | — |
| RF02 | Base de conocimiento | `*/articulos`, `models/articulo` (Majo) | `pages/conocimiento.html` | — |
| RF03 | Embeddings | `services/indexacion` + `clients/n8n.client.js` (Majo / Evelyn) | botón Reindexar | Flujo 1 `kb-index` |
| RF04 | Búsqueda semántica | `services/asistencia.service.js` (Evelyn) | panel asistente | Flujo 2 `rag-assist` |
| RF05 | Asistente RAG | `services/asistencia.service.js` (Evelyn) | panel asistente + `pages/asistente.html` (autoservicio) | Flujo 2 |
| RF06 | Análisis de datos | `*/analitica` (Evelyn: 1, 2, 4, 7) · `*/tendencias` (Majo: 3, 5, 6) + `database/analitica/*.sql` | — | — |
| RF07 | Dashboard | — | `index.html` + Chart.js | — |
| RF08 | Historial y evaluación | `*/historial` (Evelyn) | historial + estrellas 1–5 | — |
| Extra | Login y roles | `*/auth`, `middlewares/auth.js`, `middlewares/roles.js` (Evelyn) | `pages/login.html`, menú por rol | — |
| Extra | Tickets, kanban y radar | `PATCH /incidentes/:id/estado`, `/incidentes/tablero`, `/incidentes/radar`, eventos y comentarios (Evelyn) | `radar.html`, `tablero.html`, `mis-tickets.html`, historial en `incidente.html` | — |
| Extra | Gestión de usuarios | `*/admin/usuarios` (Evelyn) | `pages/usuarios.html` | — |

**Parámetros RAG:** top-k `5`, umbral de similitud **`0.67`** (calibrado en [docs/EVALUACION_RAG.md](docs/EVALUACION_RAG.md)), vectores de **768** dimensiones con distancia **Cosine**.

## 5. Datos

Base `gestion_incidentes_ti` (9 tablas en 3FN, [docs/MODELO_DATOS.md](docs/MODELO_DATOS.md)) cargada con:
10 usuarios (2 ADMIN y 8 USUARIO) · 5 categorías · 105 artículos (102 activos y verificados: 22 iniciales y 80 guías del catálogo; 2 en borrador y 1 inactivo) · 150 incidentes entre el 01/09 y el 27/11/2026 (70 % resueltos o cerrados).

Scripts en orden: `database/01_schema.sql` → `02_seed_catalogos.sql` → `03_seed_articulos.sql` → `04_seed_incidentes.sql` → `05_auth_roles.sql` → `06_tickets_kanban.sql` (estados de ticket, envío a soporte, historial y usuarios activos) → `07_articulos_catalogo.sql` (80 guías de incidentes, ver [docs/CATALOGO_INCIDENTES.md](docs/CATALOGO_INCIDENTES.md)). Si la base ya existía, basta con ejecutar las migraciones nuevas una vez.

## 6. Puesta en marcha

### Local (todo en tu PC)

```bash
# Los dos repos deben quedar como carpetas hermanas
git clone https://github.com/barriosevelyn488-web/gestion-incidentes-ti-backend.git
git clone https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend.git
cd gestion-incidentes-ti-backend
cp .env.example .env          # completar valores reales (nunca subir .env)
docker compose up -d --build  # mysql, qdrant, n8n, backend y frontend
# n8n → http://localhost:5678 → importar n8n/workflows/*.json y crear credenciales (ver n8n/README.md)
curl -X POST http://localhost:3000/api/articulos/reindexar
# App → http://localhost:8080 · Swagger → http://localhost:3000/api/docs
```

Pruebas automáticas del backend:

```bash
cd backend
npm install
npm test        # node:test, sin base de datos ni n8n
```

### Producción

Todo corre con **Docker Compose** en un servidor propio, publicado con Cloudflare y Tailscale en https://incidentes-ti.pamcing.me, con despliegue automático desde `main` mediante runners de GitHub. Guía paso a paso: [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

### Variables principales (ver [.env.example](.env.example))

| Variable | Para qué |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`, `DB_CA` | Conexión a MySQL  |
| `CORS_ORIGIN` | Orígenes permitidos, separados por coma |
| `N8N_BASE_URL`, `N8N_WEBHOOK_SECRET`, `N8N_TIMEOUT_MS` | Conexión del backend con n8n |
| `RAG_TOP_K`, `RAG_SCORE_THRESHOLD` | Parámetros del RAG (5 y 0.67) |
| `AUTH_ENABLED`, `JWT_SECRET`, `JWT_EXPIRES_IN` | Login y roles |

## 7. Probar la API

- **Swagger UI:** `/api/docs` (sección Autenticación incluida; en producción el botón *Try it out* usa el mismo servidor).
- **Bruno:** abrir la carpeta [`bruno/`](bruno) y elegir el entorno `Local` o `Produccion`. Empezar por `00_Autenticacion/01_Login_Admin`; Bruno guarda la cookie para el resto.
- **Postman:** [docs/postman/Gestion_Incidentes_TI_RAG.postman_collection.json](docs/postman/Gestion_Incidentes_TI_RAG.postman_collection.json).

## 8. Pruebas y evidencias

Las 10 pruebas funcionales obligatorias están en [docs/PRUEBAS.md](docs/PRUEBAS.md) y sus evidencias (JSON, salidas SQL y capturas) en [docs/pruebas/](docs/pruebas). La prueba del login y la matriz de roles está en [docs/pruebas/T57_auth_roles.txt](docs/pruebas/T57_auth_roles.txt).

Capturas de las pantallas: [repositorio del frontend · docs/capturas](https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend/tree/dev/docs/capturas).

## 9. Documentación

| Documento | Contenido |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Flujo Git, convención de commits, PRs, ciclo diario |
| [docs/ESTRUCTURA.md](docs/ESTRUCTURA.md) | Árbol de archivos con la dueña de cada uno |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Componentes, decisiones (ADR), secuencias, capas |
| [backend/src/docs/openapi.yaml](backend/src/docs/openapi.yaml) | Contrato OpenAPI que muestra Swagger UI |
| [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md) | Local y producción: servidor propio, Docker, Cloudflare, runners |
| [docs/CONTRATOS_API.md](docs/CONTRATOS_API.md) | Endpoints REST con ejemplos JSON |
| [docs/CONTRATOS_N8N.md](docs/CONTRATOS_N8N.md) | Webhooks Express ↔ n8n, Gemini, OpenAI y Qdrant |
| [docs/MODELO_DATOS.md](docs/MODELO_DATOS.md) | 9 tablas, reglas de integridad e índices |
| [docs/DISENO_TICKETS_KANBAN.md](docs/DISENO_TICKETS_KANBAN.md) | Tickets, kanban, radar, historial y gestión de usuarios |
| [docs/DATOS_SEMILLA.md](docs/DATOS_SEMILLA.md) | Reglas de los datos iniciales |
| [docs/ANALITICA.md](docs/ANALITICA.md) | 7 indicadores, fórmulas y filtros |
| [docs/EVALUACION_RAG.md](docs/EVALUACION_RAG.md) | Calibración y justificación del umbral 0.67 |
| [docs/PRUEBAS.md](docs/PRUEBAS.md) | 10 pruebas funcionales con evidencias |
| [docs/INFORME_ANALITICA.md](docs/INFORME_ANALITICA.md) | Informe de análisis de datos |
| [docs/POO_SOLID_ARTICULOS_Y_ANALITICA.md](docs/POO_SOLID_ARTICULOS_Y_ANALITICA.md) | Clases, herencia y principios SOLID aplicados |
| [AI_USAGE.md](AI_USAGE.md) | Uso de inteligencia artificial |

## 10. Equipo

| Integrante | GitHub | Rol | Carpetas principales |
|---|---|---|---|
| Allison Vargas | `allisonrvargas` | Frontend completo, dashboard, UX/UI y presentación | repo `gestion-incidentes-ti-frontend` |
| Evelyn Barrios | `barriosevelyn488-web` | Backend core, seguridad (login y roles), BD, orquestación Express ↔ n8n, analítica 1/2/4/7, Docker y despliegue | `backend/`, `database/01_schema.sql`, `database/05_auth_roles.sql`, `docker-compose.yml`, `bruno/` |
| Majo | `MariaJoseMontepequeZet` | n8n + Qdrant + IA (RF03–RF05), RF02 backend, semillas, analítica 3/5/6, vista de autoservicio | `n8n/`, `backend/src/*/articulos*`, `tendencias*`, `database/0[2-4]_seed_*.sql` |
