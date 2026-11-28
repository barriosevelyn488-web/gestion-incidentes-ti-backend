# Estructura del repositorio backend · archivo por archivo

> **[E]** = Evelyn · **[M]** = Majo · **[E+M]** = las dos · **[Todas]** = equipo. Cada archivo ya existe vacío con un encabezado que dice dueña, tarea y propósito: solo hay que rellenarlo en la rama `feature/*` correspondiente.
> Repo hermano del frontend: [gestion-incidentes-ti-frontend](https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend)

## 1. Árbol

```
gestion-incidentes-ti-backend/
├─ backend/
│  ├─ src/
│  │  ├─ clients/
│  │  │  └─ n8n.client.js                        [E] fetch a n8n con timeout (AbortController) y x-webhook-secret
│  │  ├─ config/
│  │  │  ├─ db.js                                [E] Pool mysql2/promise (Singleton) + helper de transacción
│  │  │  ├─ env.js                               [E] Lee .env con dotenv, valida y exporta la configuración
│  │  │  └─ swagger.js                           [E] Sirve src/docs/openapi.yaml con swagger-ui-express en /api/docs
│  │  ├─ controllers/
│  │  │  ├─ analitica.controller.js              [E] Ind 1, 2, 4, 7 y resumen
│  │  │  ├─ articulos.controller.js              [M] Recibe req → service → responde
│  │  │  ├─ asistencia.controller.js             [E] Recibe req → orquestador → 201
│  │  │  ├─ catalogos.controller.js              [E] Recibe req → service → responde
│  │  │  ├─ historial.controller.js              [E] Recibe req → service → responde
│  │  │  ├─ incidentes.controller.js             [E] Recibe req → service → responde
│  │  │  └─ tendencias.controller.js             [M] Ind 3, 5 y 6
│  │  ├─ docs/
│  │  │  └─ openapi.yaml                         [E+M] Swagger: contrato interactivo (cada una documenta sus endpoints)
│  │  ├─ middlewares/
│  │  │  ├─ errorHandler.js                      [E] Responde TODOS los errores con el mismo JSON
│  │  │  ├─ notFound.js                          [E] 404 para rutas que no existen
│  │  │  └─ validate.js                          [E] Junta errores de express-validator → 400
│  │  ├─ models/
│  │  │  ├─ analitica.model.js                   [E] SQL de Ind 1, 2, 4, 7
│  │  │  ├─ articulo.model.js                    [M] SQL de artículos + validar fuentes activas
│  │  │  ├─ calificacion.model.js                [E] SQL de calificaciones
│  │  │  ├─ categoria.model.js                   [E] SQL de categorías
│  │  │  ├─ consulta.model.js                    [E] SQL de consultas_ia
│  │  │  ├─ incidente.model.js                   [E] SQL de incidentes (filtros, paginación, estado)
│  │  │  ├─ respuesta.model.js                   [E] SQL de respuestas_ia y fuentes_respuesta
│  │  │  ├─ tendencias.model.js                  [M] SQL de Ind 3, 5, 6
│  │  │  └─ usuario.model.js                     [E] SQL de usuarios
│  │  ├─ routes/
│  │  │  ├─ analitica.routes.js                  [E] /analitica: resumen, periodo, categoría, tasa, prioridad
│  │  │  ├─ articulos.routes.js                  [M] CRUD de artículos, estado y reindexar (RF02/RF03)
│  │  │  ├─ asistencia.routes.js                 [E] POST /incidentes/:id/asistencia (RF04/RF05)
│  │  │  ├─ catalogos.routes.js                  [E] GET /categorias, GET /usuarios
│  │  │  ├─ health.routes.js                     [E] GET /health
│  │  │  ├─ historial.routes.js                  [E] Historial de consultas y calificación (RF08)
│  │  │  ├─ incidentes.routes.js                 [E] CRUD de incidentes y cambio de estado (RF01)
│  │  │  ├─ index.js                             [E] Junta todas las rutas bajo /api
│  │  │  └─ tendencias.routes.js                 [M] /analitica: tendencia, tiempo, recurrente
│  │  ├─ services/
│  │  │  ├─ analitica.service.js                 [E] Ind 1, 2, 4, 7 y resumen (convierte DECIMAL a number)
│  │  │  ├─ articulos.service.js                 [M] Reglas del artículo + llama a indexacion.service
│  │  │  ├─ asistencia.service.js                [E] ORQUESTADOR RAG: valida, n8n, fuentes, transacción
│  │  │  ├─ catalogos.service.js                 [E] Lectura de catálogos
│  │  │  ├─ historial.service.js                 [E] Historial completo y calificación (409 si ya existe)
│  │  │  ├─ incidentes.service.js                [E] Reglas: FKs existen, fecha_resolucion coherente
│  │  │  ├─ indexacion.service.js                [M] Arma el lote para kb-index y guarda indexado_en
│  │  │  └─ tendencias.service.js                [M] Ind 3, 5 y 6
│  │  ├─ utils/
│  │  │  ├─ AppError.js                          [E] Error con código HTTP: new AppError(404, 'NOT_FOUND', 'No existe')
│  │  │  ├─ filtros.js                           [E] Convierte query → [fecha_inicio, fecha_fin, categoria_id, prioridad]
│  │  │  ├─ paginacion.js                        [E] page / limit (máx 100) → offset
│  │  │  └─ response.js                          [E] ok(res, data, meta) y forma única de respuesta
│  │  ├─ validators/
│  │  │  ├─ analitica.validator.js               [E] Fechas, categoría y prioridad de los filtros
│  │  │  ├─ articulos.validator.js               [M] Reglas de los campos del artículo
│  │  │  ├─ asistencia.validator.js              [E] Pregunta opcional; bloquea solo-espacios
│  │  │  ├─ historial.validator.js               [E] Puntuación entero 1-5, comentario ≤ 500
│  │  │  └─ incidentes.validator.js              [E] Reglas de título, descripción, prioridad, estado, ids
│  │  ├─ app.js                                  [E] Arma Express: helmet, cors, json, rutas, Swagger, 404 y errores
│  │  ├─ index.js                                [E] export default app: entrada que usa Vercel
│  │  └─ server.js                               [E] app.listen: arranca el servidor (solo local)
│  ├─ Dockerfile                                 [E] Imagen node:22-alpine del API
│  ├─ package.json                               [E] "type": "module", scripts dev/start y dependencias
│  └─ vercel.json                                [E] maxDuration 60 s de la función
├─ database/
│  ├─ analitica/
│  │  ├─ ind1_total_periodo.sql                  [E] Ind 1
│  │  ├─ ind2_por_categoria.sql                  [E] Ind 2
│  │  ├─ ind3_tendencia.sql                      [M] Ind 3
│  │  ├─ ind4_tasa_resolucion.sql                [E] Ind 4
│  │  ├─ ind5_tiempo_resolucion.sql              [M] Ind 5
│  │  ├─ ind6_categoria_recurrente.sql           [M] Ind 6
│  │  └─ ind7_por_prioridad.sql                  [E] Ind 7
│  ├─ scripts/
│  │  └─ generar_incidentes.js                   [M] Genera 04_seed_incidentes.sql (reproducible)
│  ├─ verificacion/
│  │  └─ conteos.sql                             [M] Conteos y coherencia de la semilla
│  ├─ 01_schema.sql                              [E] 8 tablas con FK, CHECK, UNIQUE e índices
│  ├─ 02_seed_catalogos.sql                      [M] 10 usuarios y 5 categorías
│  ├─ 03_seed_articulos.sql                      [M] 25 artículos técnicos
│  └─ 04_seed_incidentes.sql                     [M] 150 incidentes coherentes
├─ docs/
│  ├─ diagramas/                                 [E] er.png, arquitectura.png (+ Mermaid en los .md)
│  ├─ postman/                                   [E] Colección Postman exportada
│  ├─ presentacion/                              [A] Presentación final
│  ├─ pruebas/                                   [Todas] Capturas PXX_*.png
│  ├─ ANALITICA.md                               [E+M] 7 indicadores y patrón de filtros
│  ├─ ARQUITECTURA.md                            [E] Componentes, capas, decisiones, secuencias
│  ├─ CONTRATOS_API.md                           [E] Contrato REST explicado con ejemplos
│  ├─ CONTRATOS_N8N.md                           [M] Webhooks, Gemini y Qdrant
│  ├─ DATOS_SEMILLA.md                           [M] Reglas de los datos iniciales
│  ├─ DESPLIEGUE.md                              [E] Local y producción: Aiven, Vercel, n8n + ngrok
│  ├─ EVALUACION_RAG.md                          [M] Tabla de scores y justificación del umbral
│  ├─ INFORME_ANALITICA.md                       [E+M] Informe con ≥ 3 conclusiones
│  ├─ MODELO_DATOS.md                            [E] 8 tablas, reglas e índices
│  └─ PRUEBAS.md                                 [Todas] 10 pruebas con evidencia
├─ n8n/
│  ├─ evaluacion/
│  │  └─ consultas_eval.json                     [M] 12 consultas para calibrar el umbral
│  └─ workflows/
│     ├─ 01_indexacion_kb.json                   [M] Flujo 1 exportado (sin claves)
│     └─ 02_asistente_rag.json                   [M] Flujo 2 exportado (sin claves)
├─ .env.example                                  [E] Variables sin valores reales; cada una lo copia a .env
├─ AI_USAGE.md                                   [Todas] Uso de IA: qué se pidió y qué se decidió
├─ CHANGELOG.md                                  [E] Qué cambió en cada versión (v0.1.0 … v1.0.0)
├─ docker-compose.yml                            [E] Levanta mysql, qdrant, n8n, backend y frontend (repo hermano)
└─ README.md                                     [E] Cómo instalar, arquitectura, endpoints, equipo, capturas
```

## 2. Capas del backend

| Capa | Carpeta | Hace | No hace | En palabras sencillas |
|---|---|---|---|---|
| routes | `src/routes/` | Asocia método + ruta → validador → controller | Lógica | El **mesero**: recibe el pedido |
| validators + validate | `src/validators/`, `middlewares/validate.js` | Revisa que los datos tengan sentido (express-validator) → 400 | Acceso a BD | El **portero** |
| controllers | `src/controllers/` | Lee `req`, llama al service, responde con `utils/response.js` | SQL | Pasa el pedido a la cocina |
| services | `src/services/` | Reglas de negocio, transacciones, llamadas a n8n (vía `clients/`) | Conocer `req/res` | El **chef** |
| models | `src/models/` | Solo SQL parametrizado con `?` (patrón Repository) | Reglas de negocio | La **bodega** |
| clients | `src/clients/` | Hablar con servicios externos (n8n) | Reglas de negocio | El **teléfono** a n8n |
| middlewares | `src/middlewares/` | 404 y manejo único de errores | — | — |
| config / utils | `src/config/`, `src/utils/` | .env, pool MySQL, Swagger · AppError, respuesta, filtros, paginación | — | — |

**Flujo de una petición:** `helmet → cors → express.json → route → validator → validate → controller → service (transacción si aplica) → model → MySQL`. Si algo falla en cualquier paso, el error llega a `errorHandler`, que responde con el código HTTP correcto.

**Cada módulo tiene la misma fila de archivos:** `<m>.routes.js → <m>.validator.js → <m>.controller.js → <m>.service.js → <m>.model.js`. Si entiendes uno, entiendes todos.

| Módulo | Dueña | routes | validator | controller | service | model |
|---|---|---|---|---|---|---|
| Catálogos | Evelyn | catalogos | — | catalogos | catalogos | usuario, categoria |
| Incidentes RF01 | Evelyn | incidentes | incidentes | incidentes | incidentes | incidente |
| Artículos RF02/RF03 | **Majo** | articulos | articulos | articulos | articulos + indexacion | articulo |
| Asistencia RF04/RF05 | Evelyn | asistencia | asistencia | asistencia | asistencia (+ clients/n8n) | consulta, respuesta, articulo |
| Historial RF08 | Evelyn | historial | historial | historial | historial | consulta, respuesta, calificacion |
| Analítica 1·2·4·7 | Evelyn | analitica | analitica | analitica | analitica | analitica |
| Analítica 3·5·6 | **Majo** | tendencias | analitica | tendencias | tendencias | tendencias |

**Patrones:** Singleton (un solo pool en `config/db.js`), Repository (`models/`), Middleware (cadena de Express), Cliente/Adapter (`clients/n8n.client.js`). **SOLID:** S = cada archivo una tarea; D = los services dependen de los models, no del driver.

**Dependencias del backend:** `express`, `mysql2`, `dotenv`, `cors`, `helmet`, `express-validator`, `swagger-ui-express` · desarrollo: `nodemon` (o `node --watch`).


## 3. Tabla de propiedad (para buscar rápido)

| Archivo / carpeta | Dueña | Tarea | Para qué sirve |
|---|---|---|---|
| `docker-compose.yml` | Evelyn | T11·T25·T35 | Levanta mysql, qdrant, n8n, backend y frontend (repo hermano) |
| `.env.example` | Evelyn | T01 | Variables sin valores reales; cada una lo copia a .env |
| `CHANGELOG.md` | Evelyn | T13 | Qué cambió en cada versión (v0.1.0 … v1.0.0) |
| `README.md` | Evelyn | T44 | Cómo instalar, arquitectura, endpoints, equipo, capturas |
| `AI_USAGE.md` | Equipo | diario | Uso de IA: qué se pidió y qué se decidió |
| `backend/package.json` | Evelyn | T09 | "type": "module", scripts dev/start y dependencias |
| `backend/Dockerfile` | Evelyn | T25 | Imagen node:22-alpine del API |
| `backend/src/server.js` | Evelyn | T09 | app.listen: arranca el servidor (solo local) |
| `backend/src/index.js` | Evelyn | T54 | export default app: entrada que usa Vercel |
| `backend/vercel.json` | Evelyn | T54 | maxDuration 60 s de la función |
| `backend/src/docs/openapi.yaml` | Evelyn + Majo | T03 | Swagger: contrato interactivo (cada una documenta sus endpoints) |
| `backend/src/app.js` | Evelyn | T09 | Arma Express: helmet, cors, json, rutas, Swagger, 404 y errores |
| `backend/src/config/env.js` | Evelyn | T09 | Lee .env con dotenv, valida y exporta la configuración |
| `backend/src/config/db.js` | Evelyn | T09 | Pool mysql2/promise (Singleton) + helper de transacción |
| `backend/src/config/swagger.js` | Evelyn | T37 | Sirve src/docs/openapi.yaml con swagger-ui-express en /api/docs |
| `backend/src/routes/index.js` | Evelyn | T09 | Junta todas las rutas bajo /api |
| `backend/src/routes/health.routes.js` | Evelyn | T09 | GET /health |
| `backend/src/routes/catalogos.routes.js` | Evelyn | T15 | GET /categorias, GET /usuarios |
| `backend/src/routes/incidentes.routes.js` | Evelyn | T14·T15 | CRUD de incidentes y cambio de estado (RF01) |
| `backend/src/routes/articulos.routes.js` | Majo | T16·T19 | CRUD de artículos, estado y reindexar (RF02/RF03) |
| `backend/src/routes/asistencia.routes.js` | Evelyn | T28 | POST /incidentes/:id/asistencia (RF04/RF05) |
| `backend/src/routes/historial.routes.js` | Evelyn | T29 | Historial de consultas y calificación (RF08) |
| `backend/src/routes/analitica.routes.js` | Evelyn | T30 | /analitica: resumen, periodo, categoría, tasa, prioridad |
| `backend/src/routes/tendencias.routes.js` | Majo | T31 | /analitica: tendencia, tiempo, recurrente |
| `backend/src/middlewares/validate.js` | Evelyn | T09 | Junta errores de express-validator → 400 |
| `backend/src/middlewares/notFound.js` | Evelyn | T09 | 404 para rutas que no existen |
| `backend/src/middlewares/errorHandler.js` | Evelyn | T09 | Responde TODOS los errores con el mismo JSON |
| `backend/src/validators/incidentes.validator.js` | Evelyn | T15 | Reglas de título, descripción, prioridad, estado, ids |
| `backend/src/validators/articulos.validator.js` | Majo | T16 | Reglas de los campos del artículo |
| `backend/src/validators/asistencia.validator.js` | Evelyn | T28 | Pregunta opcional; bloquea solo-espacios |
| `backend/src/validators/historial.validator.js` | Evelyn | T29 | Puntuación entero 1-5, comentario ≤ 500 |
| `backend/src/validators/analitica.validator.js` | Evelyn | T30 | Fechas, categoría y prioridad de los filtros |
| `backend/src/controllers/catalogos.controller.js` | Evelyn | T15 | Recibe req → service → responde |
| `backend/src/controllers/incidentes.controller.js` | Evelyn | T14·T15 | Recibe req → service → responde |
| `backend/src/controllers/articulos.controller.js` | Majo | T16·T19 | Recibe req → service → responde |
| `backend/src/controllers/asistencia.controller.js` | Evelyn | T28 | Recibe req → orquestador → 201 |
| `backend/src/controllers/historial.controller.js` | Evelyn | T29 | Recibe req → service → responde |
| `backend/src/controllers/analitica.controller.js` | Evelyn | T30 | Ind 1, 2, 4, 7 y resumen |
| `backend/src/controllers/tendencias.controller.js` | Majo | T31 | Ind 3, 5 y 6 |
| `backend/src/services/catalogos.service.js` | Evelyn | T15 | Lectura de catálogos |
| `backend/src/services/incidentes.service.js` | Evelyn | T14·T15 | Reglas: FKs existen, fecha_resolucion coherente |
| `backend/src/services/articulos.service.js` | Majo | T16·T19 | Reglas del artículo + llama a indexacion.service |
| `backend/src/services/indexacion.service.js` | Majo | T19 | Arma el lote para kb-index y guarda indexado_en |
| `backend/src/services/asistencia.service.js` | Evelyn | T28 | ORQUESTADOR RAG: valida, n8n, fuentes, transacción |
| `backend/src/services/historial.service.js` | Evelyn | T29 | Historial completo y calificación (409 si ya existe) |
| `backend/src/services/analitica.service.js` | Evelyn | T30 | Ind 1, 2, 4, 7 y resumen (convierte DECIMAL a number) |
| `backend/src/services/tendencias.service.js` | Majo | T31 | Ind 3, 5 y 6 |
| `backend/src/clients/n8n.client.js` | Evelyn | T18 | fetch a n8n con timeout (AbortController) y x-webhook-secret |
| `backend/src/models/usuario.model.js` | Evelyn | T15 | SQL de usuarios |
| `backend/src/models/categoria.model.js` | Evelyn | T15 | SQL de categorías |
| `backend/src/models/incidente.model.js` | Evelyn | T14·T15 | SQL de incidentes (filtros, paginación, estado) |
| `backend/src/models/articulo.model.js` | Majo | T16 | SQL de artículos + validar fuentes activas |
| `backend/src/models/consulta.model.js` | Evelyn | T28·T29 | SQL de consultas_ia |
| `backend/src/models/respuesta.model.js` | Evelyn | T28 | SQL de respuestas_ia y fuentes_respuesta |
| `backend/src/models/calificacion.model.js` | Evelyn | T29 | SQL de calificaciones |
| `backend/src/models/analitica.model.js` | Evelyn | T30 | SQL de Ind 1, 2, 4, 7 |
| `backend/src/models/tendencias.model.js` | Majo | T31 | SQL de Ind 3, 5, 6 |
| `backend/src/utils/AppError.js` | Evelyn | T09 | Error con código HTTP: new AppError(404, 'NOT_FOUND', 'No existe') |
| `backend/src/utils/response.js` | Evelyn | T09 | ok(res, data, meta) y forma única de respuesta |
| `backend/src/utils/filtros.js` | Evelyn | T30 | Convierte query → [fecha_inicio, fecha_fin, categoria_id, prioridad] |
| `backend/src/utils/paginacion.js` | Evelyn | T14 | page / limit (máx 100) → offset |
| `database/01_schema.sql` | Evelyn | T06 | 8 tablas con FK, CHECK, UNIQUE e índices |
| `database/02_seed_catalogos.sql` | Majo | T07 | 10 usuarios y 5 categorías |
| `database/03_seed_articulos.sql` | Majo | T07 | 25 artículos técnicos |
| `database/04_seed_incidentes.sql` | Majo | T08 | 150 incidentes coherentes |
| `database/scripts/generar_incidentes.js` | Majo | T08 | Genera 04_seed_incidentes.sql (reproducible) |
| `database/analitica/ind1_total_periodo.sql` | Evelyn | T22 | Ind 1 |
| `database/analitica/ind2_por_categoria.sql` | Evelyn | T22 | Ind 2 |
| `database/analitica/ind3_tendencia.sql` | Majo | T23 | Ind 3 |
| `database/analitica/ind4_tasa_resolucion.sql` | Evelyn | T22 | Ind 4 |
| `database/analitica/ind5_tiempo_resolucion.sql` | Majo | T23 | Ind 5 |
| `database/analitica/ind6_categoria_recurrente.sql` | Majo | T23 | Ind 6 |
| `database/analitica/ind7_por_prioridad.sql` | Evelyn | T22 | Ind 7 |
| `database/verificacion/conteos.sql` | Majo | T08 | Conteos y coherencia de la semilla |
| `n8n/workflows/01_indexacion_kb.json` | Majo | T17·T47 | Flujo 1 exportado (sin claves) |
| `n8n/workflows/02_asistente_rag.json` | Majo | T24·T27·T47 | Flujo 2 exportado (sin claves) |
| `n8n/evaluacion/consultas_eval.json` | Majo | T36 | 12 consultas para calibrar el umbral |
| `docs/CONTRATOS_API.md` | Evelyn | T03 | Contrato REST explicado con ejemplos |
| `docs/CONTRATOS_N8N.md` | Majo | T04 | Webhooks, Gemini y Qdrant |
| `docs/ARQUITECTURA.md` | Evelyn | T01 | Componentes, capas, decisiones, secuencias |
| `docs/DESPLIEGUE.md` | Evelyn | T52-T56 | Local y producción: Aiven, Vercel, n8n + ngrok |
| `docs/MODELO_DATOS.md` | Evelyn | T06 | 8 tablas, reglas e índices |
| `docs/DATOS_SEMILLA.md` | Majo | T08 | Reglas de los datos iniciales |
| `docs/ANALITICA.md` | Evelyn + Majo | T22·T23 | 7 indicadores y patrón de filtros |
| `docs/EVALUACION_RAG.md` | Majo | T36 | Tabla de scores y justificación del umbral |
| `docs/PRUEBAS.md` | Equipo | T37-T39 | 10 pruebas con evidencia |
| `docs/INFORME_ANALITICA.md` | Evelyn + Majo | T41·T42 | Informe con ≥ 3 conclusiones |
| `docs/diagramas/` | Evelyn | T43 | er.png, arquitectura.png (+ Mermaid en los .md) |
| `docs/postman/` | Evelyn | T37 | Colección Postman exportada |
| `docs/pruebas/` | Equipo | T37-T39 | Capturas PXX_*.png |
| `docs/presentacion/` | Allison | T45 | Presentación final |
