# Despliegue y conexión de todas las partes

> Responsable general: **Evelyn** · n8n + Qdrant: **Majo** · Frontend: **Allison**
> Hay **dos entornos**: *local* (cada una en su PC, para programar) y *producción* (lo que abre el profe con un link).

## 1. Mapa de producción

```mermaid
flowchart LR
    U["Profe / usuario<br/>navegador"] --> FE["Frontend<br/>Vercel<br/>gestion-incidentes-ti-frontend.vercel.app"]
    FE -- "fetch JSON /api" --> BE["Backend Express<br/>Vercel (función Node)<br/>gestion-incidentes-ti-backend.vercel.app/api"]
    BE -- "SQL + SSL" --> DB[("MySQL 8<br/>Aiven · plan Developer")]
    BE -- "webhook + x-webhook-secret" --> NG["ngrok<br/>dominio estático gratis"]
    NG --> N8["n8n Community<br/>repo base del profe (Docker)<br/>PC de Majo"]
    N8 --> QD[("Qdrant<br/>mismo Docker que n8n")]
    N8 --> GE["Google Gemini API"]
```

| Pieza | Dónde vive | Costo | Responsable | URL de ejemplo |
|---|---|---|---|---|
| Frontend | **Vercel** (proyecto estático) | Gratis | Allison | `https://gestion-incidentes-ti-frontend.vercel.app` |
| Backend Express | **Vercel** (Express como función) | Gratis | Evelyn | `https://gestion-incidentes-ti-backend.vercel.app/api` |
| MySQL | **Aiven for MySQL · Developer** | ≈ 5 USD/mes | Evelyn | `mysql-xxxx.aivencloud.com:PUERTO` (SSL) |
| n8n | **Repo base del profe** `n8n-base-config-alcore` (Docker, n8n Community) | Gratis, sin vencimiento | Majo | `https://<dominio>.ngrok-free.app` |
| Publicación de n8n | **ngrok** con dominio estático gratis | Gratis | Majo | ídem |
| Qdrant | Contenedor `qdrant/qdrant` agregado al compose del repo del profe | Gratis | Majo | interno: `http://qdrant:6333` |
| IA | Google Gemini API | Capa gratis / clave del equipo | Majo | — |

> [!IMPORTANT]
> **El día de la sustentación** la PC que corre n8n (Majo; respaldo: Evelyn, que también tiene el fork del repo del profe) debe estar **encendida, con Docker y ngrok arriba**. Si no, el asistente responde `Error` (el resto de la app sigue funcionando).

> [!NOTE]
> Aiven retiró su plan gratis de MySQL (no se pueden crear nuevos desde el 06/11/2026), por eso se usa el plan **Developer**. Alternativa sin costo solo para local: el MySQL del `docker-compose.yml`.

## 2. Mapa local (para programar)

| Pieza | Cómo se levanta | URL |
|---|---|---|
| MySQL | `docker compose up -d mysql` (este repo) | `127.0.0.1:3307` |
| n8n + Qdrant | Repo del profe (`./start.ps1`) **o** `docker compose up -d n8n qdrant` (este repo) | `http://localhost:5678` · `http://localhost:6333` |
| Backend | `cd backend && npm run dev` | `http://localhost:3000/api` · Swagger `/api/docs` |
| Frontend | Live Server (VS Code) en el repo frontend | `http://127.0.0.1:5500` |

Todo junto (lo que usaría un evaluador): `docker compose up -d --build` en este repo (5 servicios, frontend desde la carpeta hermana).

## 3. Cómo se conectan (variables que unen las piezas)

| Conexión | Variable | Local | Producción |
|---|---|---|---|
| Frontend → Backend | `js/config.js` (`API_BASE_URL`) | `http://localhost:3000/api` | `https://gestion-incidentes-ti-backend.vercel.app/api` |
| Backend acepta al Frontend | `CORS_ORIGIN` | `http://127.0.0.1:5500,http://localhost:8080` | + `https://gestion-incidentes-ti-frontend.vercel.app` |
| Backend → MySQL | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `DB_CA` | `localhost`, `3307`, …, `DB_SSL=false` | host/puerto de Aiven, `DB_SSL=true`, `DB_CA`=certificado |
| Backend → n8n | `N8N_BASE_URL`, `N8N_WEBHOOK_SECRET`, `N8N_TIMEOUT_MS` | `http://localhost:5678` | `https://<dominio>.ngrok-free.app` |
| n8n → Qdrant | URL en el nodo HTTP | `http://qdrant:6333` | `http://qdrant:6333` (mismo Docker) |
| n8n → Gemini | Credencial *Header Auth* `x-goog-api-key` | clave | clave |
| n8n publica sus webhooks | `WEBHOOK_URL` (repo del profe) | `http://localhost:5678/` | `https://<dominio>.ngrok-free.app/` |

| Sesión y roles | `AUTH_ENABLED`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV` | `AUTH_ENABLED=true`, secreto local | `AUTH_ENABLED=true`, `JWT_SECRET` propio y largo, `NODE_ENV=production` (sin `JWT_SECRET` válido el backend **no arranca**) |

```js
// frontend/js/config.js — elige la API según dónde se abre la página
const enLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API_BASE_URL = !enLocal
  ? '/api' // Vercel: vercel.json reenvía /api al backend (misma cookie, mismo dominio)
  : location.port === '8080' ? 'http://localhost:3000/api' : 'https://gestion-incidentes-ti-backend.vercel.app/api';
export const USE_MOCKS = false;
```

## 4. Paso a paso de producción

### 4.1 MySQL en Aiven (Evelyn · T52)
1. https://console.aiven.io → **Create service** → MySQL → plan **Developer** → región cercana (us-east).
2. En *Overview* copiar **Host, Port, User, Password** y descargar **CA certificate**.
3. MySQL Workbench → nueva conexión con esos datos → pestaña **SSL**: *Use SSL = Require*, *SSL CA File* = el certificado.
4. Ejecutar `database/01_schema.sql` → `02` → `03` → `04` → `05_auth_roles.sql` → `06_tickets_kanban.sql` (cada uno empieza con `SET NAMES utf8mb4;`). Si la base **ya existía** con datos, ejecutar **solo** los que falten, una vez (hoy: `06_tickets_kanban.sql`). Sin el `06`, registrar tickets falla porque no existen `incidente_eventos` ni `enviado_soporte_en`.
5. Verificar con `database/verificacion/conteos.sql`.

### 4.2 n8n + Qdrant + ngrok (Majo · T53)
1. Hacer fork de https://github.com/anndreloopez012/n8n-base-config-alcore y clonarlo.
2. En su `docker-compose.yml` agregar el servicio **qdrant** (misma red `alcore_net`) y en `n8n.environment`: `N8N_BLOCK_ENV_ACCESS_IN_NODE: "false"`.
   ```yaml
   qdrant:
     image: qdrant/qdrant:latest
     container_name: alcore-qdrant
     restart: unless-stopped
     ports: ["6333:6333"]
     volumes: [qdrant_storage:/qdrant/storage]
     networks: [alcore_net]
   # y en volumes: qdrant_storage:
   ```
3. Cuenta en https://ngrok.com → copiar **authtoken** → en *Domains* reclamar el **dominio estático gratis**.
4. En el `.env` del repo del profe: `NGROK_AUTHTOKEN=…`, `WEBHOOK_URL=https://<dominio>.ngrok-free.app/`, `N8N_EDITOR_BASE_URL=https://<dominio>.ngrok-free.app/`.
5. En el servicio `ngrok` del compose usar el dominio fijo: `command: ["http", "n8n:5678", "--url=<dominio>.ngrok-free.app", "--log=stdout"]`.
6. `docker compose --profile tunnel up -d` → abrir `https://<dominio>.ngrok-free.app`.
7. Importar `n8n/workflows/*.json` de este repo, crear credenciales y **activar** los workflows.

**Notas de la instalación real (T53, 30/11/2026):**

- Crear la cuenta de propietario **antes** de levantar ngrok (`docker compose up -d qdrant postgres n8n` y entrar por `http://localhost:5678`): en un n8n recién creado, el primero que entra se queda como propietario.
- Qdrant se publica solo en `127.0.0.1:6333`; ngrok expone únicamente n8n.
- Variables de n8n añadidas: `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`, `QDRANT_URL`, `QDRANT_COLLECTION`, `GEMINI_CHAT_MODEL` y `N8N_PROXY_HOPS=1`.
- Si el puerto 5433 está ocupado, cambiar `POSTGRES_PORT`. La API de Node de ejemplo no se levanta (usa el 3000, igual que el backend).
- Crear la colección `kb_articulos` (ver [CONTRATOS_N8N.md](CONTRATOS_N8N.md), sección 1) y después reindexar.
- Para la demo: `docker compose up -d qdrant postgres n8n ngrok`.

- Redacción: OpenAI con `OPENAI_CHAT_MODEL=gpt-4.1-mini` y la credencial `OpenAI API Key` (consume saldo). Embeddings: Gemini. `gemini-3.6-flash` gratis admite 20 solicitudes por día.

Evidencia: [pruebas/T53_n8n_ngrok.txt](pruebas/T53_n8n_ngrok.txt).
8. Crear la colección `kb_articulos` (768, Cosine) desde un nodo HTTP o con `curl http://localhost:6333/...`.

### 4.3 Backend en Vercel (Evelyn · T54)
1. https://vercel.com → **Add New → Project** → importar `gestion-incidentes-ti-backend` → **Root Directory: `backend`**.
2. `backend/src/app.js` exporta la app (`export default app`) y `backend/vercel.json` fija la duración máxima e incluye el `openapi.yaml`:
   ```json
   { "functions": { "src/app.js": { "maxDuration": 60, "includeFiles": "src/docs/**" } } }
   ```
3. *Settings → Environment Variables*: las mismas del `.env` con valores de producción (`DB_SSL=true`, `DB_CA` = texto del certificado, `N8N_BASE_URL` = dominio ngrok, `CORS_ORIGIN` con el dominio del frontend, `AUTH_ENABLED=true`, `JWT_SECRET` propio, `NODE_ENV=production`).
4. **Deploy** → probar `https://…vercel.app/api/health` y `https://…vercel.app/api/docs`.

### 4.4 Frontend en Vercel (Allison · T55)
1. **Add New → Project** → importar `gestion-incidentes-ti-frontend` → Framework **Other** → Deploy.
2. `js/config.js` con la detección de entorno (sección 3).
3. Pedir a Evelyn que agregue el dominio en `CORS_ORIGIN` y redepliegue el backend.

### 4.5 Conexión final (Evelyn + Majo · T56)
1. En Vercel (backend): `N8N_BASE_URL=https://<dominio>.ngrok-free.app` y el mismo `N8N_WEBHOOK_SECRET` que la credencial de n8n.
2. `POST https://…vercel.app/api/articulos/reindexar` → Qdrant con los artículos activos.
3. Abrir el frontend en Vercel y ejecutar la Prueba 1 en línea.

## 5. Detalles que evitan errores en la nube

| Tema | Qué hacer |
|---|---|
| ngrok muestra una página de aviso | El cliente n8n envía el header `ngrok-skip-browser-warning: true` |
| Rate limit / IP detrás de Vercel | `app.set('trust proxy', 1)` en `app.js` |
| Conexiones MySQL en serverless | `connectionLimit: 5` en el pool |
| Certificado de Aiven en una variable | Guardarlo con `\n` y en `config/config.js` se hace `.replace(/\\n/g, '\n')` |
| Swagger en Vercel | Cargar CSS/JS de Swagger UI desde CDN (`customCssUrl`, `customJs`) y servir `src/docs/openapi.yaml` con una ruta que lo lea con `fs` |
| Timeout del asistente | `N8N_TIMEOUT_MS=30000` < `maxDuration` 60 s de Vercel |
| Secretos | Solo en *Environment Variables* de Vercel, `.env` local y credenciales de n8n. Nunca en Git |
| Despliegue automático | Cada merge a `main` redepliega el frontend en Vercel y, con el runner propio (`.github/workflows/desplegar.yml`), ambos repos en el servidor de Majo. Antes de mergear a `main` con cambios de base de datos, aplicar la migración en la base de ese entorno |
| Orden con una migración nueva | 1) ejecutar el `.sql` en la base · 2) desplegar el backend · 3) desplegar el frontend |

## 6. Checklist del día de la demo
- [ ] PC de n8n encendida: `docker compose --profile tunnel ps` → n8n, postgres, qdrant y ngrok arriba
- [ ] `https://<dominio>.ngrok-free.app` abre n8n y los 2 workflows están **activos**
- [ ] `…/api/health` responde `db: up` en Vercel
- [ ] Login con la cuenta ADMIN abre el Radar y la USUARIO abre Mis tickets; `/api/auth/me` devuelve `authEnabled: true`
- [ ] Frontend en Vercel carga el dashboard con datos de Aiven
- [ ] Prueba 1 en línea responde `Respondida`
- [ ] Plan B: video/capturas de las 10 pruebas en `docs/pruebas/`
