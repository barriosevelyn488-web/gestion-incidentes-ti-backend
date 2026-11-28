# backend/ · API Express

Node.js 22 + Express 5, JavaScript **ESM** (`"type": "module"`), MySQL con `mysql2/promise` y **SQL puro** parametrizado.
Árbol completo con dueña de cada archivo: [../docs/ESTRUCTURA.md](../docs/ESTRUCTURA.md) · Swagger: [src/docs/openapi.yaml](src/docs/openapi.yaml)

## Crear el proyecto Node (Evelyn, T09)
```bash
cd backend
npm init -y
npm pkg set type=module version=0.1.0
npm pkg set scripts.dev="nodemon src/server.js" scripts.start="node src/server.js"
npm i express mysql2 dotenv cors helmet express-validator swagger-ui-express
npm i -D nodemon
```
> Fuera de Docker usar en `.env`: `DB_HOST=localhost`, `DB_PORT=3307`, `N8N_BASE_URL=http://localhost:5678`.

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


## Reglas
- SQL siempre con placeholders `?` (nunca concatenar texto del usuario).
- Errores con `new AppError(status, code, message, details)` → `errorHandler` responde `{ ok:false, error }`.
- Transacciones con `connection.beginTransaction()` / `commit()` / `rollback()` en `asistencia.service.js`.
- Convertir `DECIMAL` a `Number` antes de responder. Nada de secretos en logs.
