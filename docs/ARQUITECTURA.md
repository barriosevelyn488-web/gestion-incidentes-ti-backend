# Arquitectura

## 1. Vista de componentes

| Componente | Tecnología | Puerto | Responsable | Responsabilidad |
|---|---|---|---|---|
| Frontend | HTML5, CSS3, JavaScript ESM, Chart.js (CDN), nginx:alpine | 8080 | Allison | Formularios, listados, panel del asistente, dashboard |
| Backend | Node.js 22 + Express 5 (ESM), `mysql2/promise`, `cors` | 3000 | Evelyn (+ Majo en `articulos` y analítica 3/5/6) | API REST, validaciones, reglas de negocio, pasarela única hacia n8n, analítica SQL |
| Base relacional | MySQL 8.0 | 3307 (host) → 3306 | Evelyn (esquema) / Majo (semillas) | Incidentes, KB, consultas IA, calificaciones, analítica |
| Automatización | n8n | 5678 | Majo | Flujo 1 indexación, Flujo 2 RAG |
| Base vectorial | Qdrant | 6333 | Majo | Vectores de artículos activos (768, Coseno) |
| IA | Google Gemini API | — | Majo | `gemini-embedding-2` (768) + modelo de chat |
| Infraestructura | Docker Compose | — | Evelyn | Levantar los 5 servicios con un comando |

> Dependencias permitidas en backend: `express`, `mysql2`, `cors`. Para desarrollo: `node --watch` (nativo). Variables con `node --env-file=.env` (nativo, Node ≥ 20.6). Pruebas opcionales con `node:test` (nativo).
> Frontend: sin frameworks. Única librería externa: **Chart.js** por CDN.

## 2. Decisiones de arquitectura (ADR)

| # | Decisión | Por qué |
|---|---|---|
| ADR-01 | **Dos repositorios**: `gestion-incidentes-ti-frontend` (Allison) y `gestion-incidentes-ti-backend` (Evelyn + Majo: Express, MySQL, n8n, compose) | Propiedad clara por equipo y experiencia previa. n8n vive en el backend porque solo Express lo consume, comparte secretos y `docker-compose`. Ambos repos tienen `AI_USAGE.md` en la raíz. Los contratos viven en `backend/docs` y son la única fuente de verdad. El compose del backend construye el frontend desde la carpeta hermana `../gestion-incidentes-ti-frontend`. |
| ADR-02 | **Contract-First** | Los contratos (`CONTRATOS_API.md`, `CONTRATOS_N8N.md`) se congelan el Día 1. Allison trabaja con mocks idénticos al contrato mientras el backend se construye. |
| ADR-03 | **MySQL 8 + SQL puro** (`mysql2/promise`, placeholders `?`) | Consultas analíticas visibles y verificables en Workbench (requisito RF07: cifras verificables). Previene inyección SQL. |
| ADR-04 | **Express es la pasarela única** | Regla de negocio: el frontend no conoce n8n/Qdrant/Gemini. Express valida antes de llamar a n8n y persiste todo el historial. |
| ADR-05 | **Embeddings y Qdrant vía nodos HTTP Request** en n8n | Control total del `id` del punto (= `articulo_id`) → upsert idempotente sin duplicados; control explícito de `score_threshold` y filtro `activo`. |
| ADR-06 | **`gemini-embedding-2` con `outputDimensionality: 768`** y distancia **Cosine** | Tamaño recomendado por la documentación de Gemini; 4× menos datos que 3072 en n8n y Qdrant. La colección se crea con `size: 768`. Cambiar modelo o dimensión obliga a recrear la colección y reindexar. |
| ADR-07 | **Doble filtro de fuentes** | n8n filtra `activo = true` en Qdrant **y** Express verifica en MySQL que cada fuente exista, esté `Activo` y `verificado = 1`. Si no queda ninguna → `Sin resultados`. |
| ADR-08 | **Compuerta anti-alucinación** | Si ningún resultado supera el umbral, n8n responde `Sin resultados` **sin llamar al LLM**. Si el LLM responde `SIN_INFORMACION` o cita ids no recuperados, se descartan. |
| ADR-09 | **La consulta siempre queda registrada** | Express crea `consultas_ia` en `Pendiente` antes de llamar a n8n y la cierra en `Respondida`, `Sin resultados` o `Error`. Nunca queda en `Pendiente` (timeout → `Error`). |

## 3. Secuencia RF04/RF05/RF08 (asistencia inteligente)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Express
    participant DB as MySQL
    participant N8 as n8n Flujo 2
    participant GE as Gemini
    participant QD as Qdrant
    FE->>BE: POST /api/incidentes/:id/asistencia
    BE->>DB: SELECT incidente
    alt descripcion vacia
        BE-->>FE: 400 (no se crea consulta, no se llama n8n)
    end
    BE->>DB: INSERT consultas_ia (Pendiente)
    BE->>N8: POST /webhook/rag-assist (x-webhook-secret, timeout 30 s)
    N8->>GE: embedContent (768)
    N8->>QD: points/search (limit, score_threshold, activo=true)
    alt 0 resultados
        N8-->>BE: estado Sin resultados (LLM no invocado)
    else 1..5 resultados
        N8->>GE: generar con contexto SOLO de las fuentes
        N8-->>BE: Respondida + solucion + pasos + fuentes(score)
    end
    BE->>DB: verificar fuentes (existen, Activo, verificado)
    BE->>DB: TRANSACCION respuestas_ia + fuentes_respuesta + UPDATE estado
    BE-->>FE: 201 consulta completa
    Note over BE,N8: error o timeout de n8n/Gemini/Qdrant → estado Error
```

## 4. Secuencia RF02/RF03 (indexación)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Express
    participant DB as MySQL
    participant N8 as n8n Flujo 1
    participant GE as Gemini
    participant QD as Qdrant
    FE->>BE: POST/PUT/PATCH /api/articulos
    BE->>DB: INSERT/UPDATE articulo
    BE->>N8: POST /webhook/kb-index {articulos:[...]}
    alt Activo y verificado
        N8->>GE: embedContent "title: ... | text: ..."
        N8->>QD: PUT points (id = articulo_id) → upsert
    else Inactivo / Borrador / no verificado
        N8->>QD: points/delete [articulo_id]
    end
    N8-->>BE: {indexados, eliminados, errores}
    BE->>DB: UPDATE indexado_en
    BE-->>FE: 200/201 + meta.indexacion
```

## 5. Backend · estructura por capas

```
backend/
├── package.json            "type": "module", scripts: start, dev
├── Dockerfile
└── src/
    ├── server.js           arranca app (listen)
    ├── app.js              express(), cors, json, rutas, 404, errores
    ├── config/env.js       lee y valida process.env (falla si falta algo)
    ├── db/pool.js          mysql2/promise createPool + helper de transacción
    ├── routes/index.js     monta /api/<modulo>
    ├── modules/
    │   ├── catalogos/      categorias, usuarios                       (Evelyn)
    │   ├── incidentes/     RF01                                       (Evelyn)
    │   ├── articulos/      RF02 + sincronización indexación          (Majo)
    │   ├── asistencia/     RF04/RF05 orquestador                      (Evelyn)
    │   ├── historial/      RF08 consultas + calificaciones            (Evelyn)
    │   └── analitica/      RF06 (1,2,4,7 Evelyn · 3,5,6 Majo)
    │       cada módulo: <m>.routes.js · <m>.controller.js · <m>.service.js · <m>.repository.js · <m>.validator.js
    ├── services/n8n.client.js   fetch + AbortController + x-webhook-secret
    ├── middlewares/        error-handler.js · not-found.js · request-logger.js
    └── utils/              http-error.js · response.js · filters.js (filtros analítica)
```

| Capa | Hace | No hace |
|---|---|---|
| routes | Asocia método + ruta → controller | Lógica |
| controller | Lee `req`, llama al validator y al service, responde con `response.js` | SQL |
| validator | Valida y normaliza entrada; lanza `HttpError(400/422)` | Acceso a BD |
| service | Reglas de negocio, transacciones, llamadas a n8n | Conocer `req/res` |
| repository | SQL parametrizado con `?` | Reglas de negocio |

**Sobre de respuesta único** (`utils/response.js`):

```json
{ "ok": true,  "data": { }, "meta": { } }
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "La descripción es obligatoria", "details": [ { "field": "descripcion", "message": "No puede estar vacía" } ] } }
```

## 6. Frontend · estructura (repo `gestion-incidentes-ti-frontend`)

```
gestion-incidentes-ti-frontend/
├── index.html                 Dashboard RF07
├── pages/
│   ├── incidentes.html        RF01 listado, filtros, registro, estado
│   ├── incidente.html         detalle + asistente RAG + historial + calificación
│   └── conocimiento.html      RF02
├── css/  variables.css · base.css · layout.css · components.css · dashboard.css
├── js/
│   ├── config.js              API_BASE_URL, USE_MOCKS
│   ├── api/                   http.js · incidentes.js · articulos.js · asistencia.js · analitica.js · catalogos.js
│   ├── components/            toast.js · loader.js · badge.js · table.js · rating.js · charts.js
│   ├── pages/                 dashboard.js · incidentes.js · incidente.js · conocimiento.js
│   └── utils/                 format.js (fechas, %) · validators.js · dom.js
├── mocks/                     JSON idénticos al contrato
├── nginx.conf
└── Dockerfile
```

## 7. Estados

| Entidad | Estados |
|---|---|
| Incidente | `Abierto`, `En proceso`, `Resuelto`, `Cerrado` |
| Prioridad | `Baja`, `Media`, `Alta`, `Crítica` |
| Artículo | `Activo`, `Borrador`, `Inactivo` + `verificado` (0/1). Fuente válida = `Activo` **y** `verificado = 1` |
| Consulta IA | `Pendiente` → `Respondida` \| `Sin resultados` \| `Error` |

## 8. Manejo de errores entre servicios

| Falla | Dónde se detecta | Resultado |
|---|---|---|
| Descripción vacía | Validator de Express | 400, sin consulta, sin n8n |
| n8n caído / timeout 30 s | `n8n.client.js` | Consulta `Error`, 201 con `estado: "Error"` |
| Gemini 4xx/5xx (clave inválida, cuota) | Rama de error del nodo HTTP en n8n | n8n responde `{ok:false, estado:"Error"}` → consulta `Error` |
| Qdrant caído | Rama de error del nodo HTTP | Igual que arriba |
| 0 resultados ≥ umbral | IF en n8n | `Sin resultados`, LLM no invocado |
| Fuente inexistente/inactiva en MySQL | Service de asistencia | Se descarta; si no queda ninguna → `Sin resultados` |
| Indexación falla al guardar artículo | Service de articulos | Artículo se guarda; `meta.indexacion = "pendiente"` |

## 9. Docker Compose (especificación para T11/T25/T35)

| Servicio | Imagen | Puertos | Volúmenes | Depende de |
|---|---|---|---|---|
| `mysql` | `mysql:8.0` | `${MYSQL_HOST_PORT}:3306` | `mysql_data:/var/lib/mysql`, `./database:/docker-entrypoint-initdb.d:ro` | — (healthcheck `mysqladmin ping`) |
| `qdrant` | `qdrant/qdrant` | `6333:6333` | `qdrant_storage:/qdrant/storage` | — |
| `n8n` | `n8nio/n8n` | `5678:5678` | `n8n_data:/home/node/.n8n`, `./n8n/workflows:/files/workflows` | qdrant |
| `backend` | build `./backend` | `3000:3000` | — | mysql (healthy), n8n |
| `frontend` | build `../gestion-incidentes-ti-frontend` (nginx) | `8080:80` | — | backend |

> Requisito: clonar los dos repos como carpetas hermanas. Para trabajar solo en el backend: `docker compose up -d mysql qdrant n8n backend`.

> Los scripts de `database/` se ejecutan en orden alfabético **solo la primera vez** que se crea el volumen. Para recargar: `docker compose down -v` (borra datos).
