# Arquitectura

## 1. Vista de componentes

| Componente | Tecnología | Puerto | Responsable | Responsabilidad |
|---|---|---|---|---|
| Frontend | HTML5, CSS3, JavaScript ESM, Chart.js (CDN), nginx:alpine | 8080 | Allison (+ Evelyn en tickets, usuarios e historial) | Vista Usuario (Radar, Mis tickets, Análisis, Historial, chat RAG) y Vista Admin (Radar, Tablero kanban, Usuarios, Análisis, Conocimiento) |
| Backend | Node.js 22 + Express 5 (ESM), `mysql2/promise`, express-validator, JWT + bcrypt, swagger-ui-express | 3000 | Evelyn (+ Majo en `articulos` y analítica 3/5/6) | API REST, validaciones, reglas de negocio, pasarela única hacia n8n, analítica SQL |
| Base relacional | MySQL 8.0 | 3307 (host) → 3306 | Evelyn (esquema) / Majo (semillas) | Incidentes, KB, consultas IA, calificaciones, analítica |
| Automatización | n8n | 5678 | Majo | Flujo 1 indexación, Flujo 2 RAG |
| Base vectorial | Qdrant | 6333 | Majo | Vectores de artículos activos (768, Coseno) |
| IA | Google Gemini API | — | Majo | `gemini-embedding-2` (768) + modelo de chat |
| Infraestructura | Docker Compose | — | Evelyn | Levantar los 5 servicios con un comando |

> Backend: `express`, `mysql2`, `dotenv`, `cors`, `helmet`, `express-validator`, `express-rate-limit`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `swagger-ui-express` (+ `nodemon` en desarrollo). Frontend: sin frameworks; única librería externa **Chart.js** (CDN).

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
| ADR-10 | **Dos entornos**: local (Docker Compose) y producción (servidor propio con Docker Compose, Caddy, MySQL, Qdrant y n8n, publicado con Cloudflare y Tailscale) | El profe abre la app con un link; detalle en [DESPLIEGUE.md](DESPLIEGUE.md). |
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

## 5. Secuencia de login y roles

```mermaid
sequenceDiagram
    participant FE as Frontend (login.html)
    participant BE as Express
    participant DB as MySQL
    FE->>BE: POST /api/auth/login {correo, password}
    Note over BE: loginRateLimit (10 intentos fallidos / 15 min) + express-validator
    BE->>DB: SELECT usuario por correo
    BE->>BE: bcrypt.compare(password, password_hash)
    alt clave incorrecta
        BE-->>FE: 401 UNAUTHENTICATED
    else cuenta desactivada (activo = 0)
        BE-->>FE: 403 ACCOUNT_DISABLED
    else correcto
        BE->>BE: jwt.sign({id, nombre, rol}, HS256, 8 h)
        BE-->>FE: 200 + Set-Cookie token (httpOnly, SameSite=Lax, secure en producción)
    end
    FE->>BE: GET /api/auth/me (la cookie viaja sola)
    BE-->>FE: usuario + rol → ADMIN va al Radar, USUARIO a Mis tickets
    FE->>BE: GET /api/admin/usuarios
    Note over BE: requireAuth (401 sin token) → requireAdmin (403 si es USUARIO)
```

## 6. Ciclo de vida del ticket

```mermaid
stateDiagram-v2
    [*] --> SinEnviar: Usuario registra · el chat consulta a n8n
    SinEnviar --> EnRevision: Usuario · Enviar a soporte
    EnRevision --> Demorado: Admin · kanban
    EnRevision --> Resuelto: Admin · kanban
    Demorado --> EnRevision: Admin · kanban
    Demorado --> Resuelto: Admin · kanban
    Resuelto --> EnRevision: Admin · kanban (reabrir)
    Resuelto --> Demorado: Admin · kanban
    SinEnviar: Sin enviar (estado Abierto)
    EnRevision: En revisión
```

Reglas en `backend/src/utils/transiciones.js`; cada cambio guarda un evento en `incidente_eventos` (historial visible en el detalle del ticket, junto con los comentarios de soporte). Detalle en [DISENO_TICKETS_KANBAN.md](DISENO_TICKETS_KANBAN.md).

## 7. Backend · capas y módulos

Árbol completo archivo por archivo con su dueña: [ESTRUCTURA.md](ESTRUCTURA.md).

| Capa | Carpeta | Hace | No hace | En palabras sencillas |
|---|---|---|---|---|
| routes | `src/routes/` | Asocia método + ruta → validador → controller | Lógica | El **mesero**: recibe el pedido |
| validators + validate | `src/validators/`, `middlewares/validate.js` | Revisa que los datos tengan sentido (express-validator) → 400 | Acceso a BD | El **portero** |
| controllers | `src/controllers/` | Lee `req`, llama al service, responde con `utils/response.js` | SQL | Pasa el pedido a la cocina |
| services | `src/services/` | Reglas de negocio, transacciones, llamadas a n8n (vía `clients/`) | Conocer `req/res` | El **chef** |
| models | `src/models/` | Solo SQL parametrizado con `?` (patrón Repository) | Reglas de negocio | La **bodega** |
| clients | `src/clients/` | Hablar con servicios externos (n8n) | Reglas de negocio | El **teléfono** a n8n |
| middlewares | `src/middlewares/` | Sesión (`auth.js`), roles (`roles.js`), validación, límites de peticiones, 404 y manejo único de errores | — | El **guardia** |
| config / utils | `src/config/`, `src/utils/` | .env, pool MySQL, Swagger · AppError, respuesta, filtros, paginación | — | — |

**Flujo de una petición:** `helmet → cors → cookieParser → express.json → rate limit → route → requireAuth/requireAdmin → validator → validate → controller → service (transacción si aplica) → model → MySQL`. Si algo falla en cualquier paso, el error llega a `errorHandler`, que responde con el código HTTP correcto.

**Cada módulo tiene la misma fila de archivos:** `<m>.routes.js → <m>.validator.js → <m>.controller.js → <m>.service.js → <m>.model.js`. Si entiendes uno, entiendes todos.

| Módulo | Dueña | routes | validator | controller | service | model |
|---|---|---|---|---|---|---|
| Catálogos | Evelyn | catalogos | — | catalogos | catalogos | usuario, categoria |
| Autenticación | Evelyn | auth | auth | auth | auth | usuario |
| Incidentes RF01 + tickets, kanban y radar | Evelyn | incidentes | incidentes | incidentes | incidentes (+ `utils/transiciones`) | incidente, evento |
| Admin · usuarios | Evelyn | admin | usuarios | usuarios | usuarios | usuario |
| Artículos RF02/RF03 | **Majo** | articulos | articulos | articulos | articulos + indexacion | articulo |
| Asistencia RF04/RF05 | Evelyn | asistencia | asistencia | asistencia | asistencia (+ clients/n8n) | consulta, respuesta, articulo |
| Historial RF08 | Evelyn | historial | historial | historial | historial | consulta, respuesta, calificacion |
| Analítica 1·2·4·7 | Evelyn | analitica | analitica | analitica | analitica | analitica |
| Analítica 3·5·6 | **Majo** | tendencias | analitica | tendencias | tendencias | tendencias |

**Patrones:** Singleton (`config/Database.js`, un solo pool), Repository (`models/`), Service Layer (`services/`), Template Method (clases base `BaseController`, `BaseService`, `BaseModel`, `BaseEntity`), inyección de dependencias por constructor, cadena de responsabilidad (middlewares), Facade/Adapter (`clients/n8n.client.js`) y tabla de estados (`utils/transiciones.js`).

**SOLID:** S = cada capa y archivo una tarea · O = un módulo nuevo extiende las clases base sin tocarlas · L = cualquier controller/service/model sustituye a su base · I = validadores y middlewares pequeños e independientes · D = los services reciben sus models por constructor (en pruebas se inyectan modelos falsos).

**Dependencias del backend:** `express`, `mysql2`, `dotenv`, `cors`, `helmet`, `express-validator`, `express-rate-limit`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `swagger-ui-express` · desarrollo: `nodemon` (o `node --watch`).

**Sobre de respuesta único** (`utils/response.js`):

```json
{ "ok": true,  "data": { }, "meta": { } }
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "La descripción es obligatoria", "details": [ { "field": "descripcion", "message": "No puede estar vacía" } ] } }
```

## 8. Frontend

Vive en el repo [gestion-incidentes-ti-frontend](https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend). Árbol y capas en su `docs/ESTRUCTURA.md` y `docs/ARQUITECTURA_FRONTEND.md`. Regla: todas las páginas piden datos por `js/api.js` (único fetch) y avisan con `js/ui.js`.

## 9. Estados

| Entidad | Estados |
|---|---|
| Incidente | `Abierto` (Sin enviar) → `En revisión` → `Demorado` / `Resuelto`. `En proceso` y `Cerrado` solo existen en la semilla histórica y se muestran como En revisión y Resuelto |
| Prioridad | `Baja`, `Media`, `Alta`, `Crítica` |
| Artículo | `Activo`, `Borrador`, `Inactivo` + `verificado` (0/1). Fuente válida = `Activo` **y** `verificado = 1` |
| Consulta IA | `Pendiente` → `Respondida` \| `Sin resultados` \| `Error` |

## 10. Manejo de errores entre servicios

| Falla | Dónde se detecta | Resultado |
|---|---|---|
| Descripción vacía | Validator de Express | 400, sin consulta, sin n8n |
| n8n caído / timeout 30 s | `n8n.client.js` | Consulta `Error`, 201 con `estado: "Error"` |
| Gemini 4xx/5xx (clave inválida, cuota) | Rama de error del nodo HTTP en n8n | n8n responde `{ok:false, estado:"Error"}` → consulta `Error` |
| Qdrant caído | Rama de error del nodo HTTP | Igual que arriba |
| 0 resultados ≥ umbral | IF en n8n | `Sin resultados`, LLM no invocado |
| Fuente inexistente/inactiva en MySQL | Service de asistencia | Se descarta; si no queda ninguna → `Sin resultados` |
| Indexación falla al guardar artículo | Service de articulos | Artículo se guarda; `meta.indexacion = "pendiente"` |

## 11. Docker Compose (especificación para T11/T25/T35)

| Servicio | Imagen | Puertos | Volúmenes | Depende de |
|---|---|---|---|---|
| `mysql` | `mysql:8.0` | `${MYSQL_HOST_PORT}:3306` | `mysql_data:/var/lib/mysql`, `./database:/docker-entrypoint-initdb.d:ro` | — (healthcheck `mysqladmin ping`) |
| `qdrant` | `qdrant/qdrant` | `6333:6333` | `qdrant_storage:/qdrant/storage` | — |
| `n8n` | `n8nio/n8n` | `5678:5678` | `n8n_data:/home/node/.n8n`, `./n8n/workflows:/files/workflows` | qdrant |
| `backend` | build `./backend` | `3000:3000` | — | mysql (healthy), n8n |
| `frontend` | build `../gestion-incidentes-ti-frontend` (nginx) | `8080:80` | — | backend |

> Requisito: clonar los dos repos como carpetas hermanas. Para trabajar solo en el backend: `docker compose up -d mysql qdrant n8n backend`.

> Los scripts de `database/` se ejecutan en orden alfabético **solo la primera vez** que se crea el volumen. Para recargar: `docker compose down -v` (borra datos).
