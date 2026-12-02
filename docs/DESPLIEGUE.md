# Despliegue y conexión de todas las partes

> Responsable general: **Evelyn** · Servidor, n8n y Qdrant: **Majo** · Frontend: **Allison**
> Hay **dos entornos**: *local* (cada una en su PC, para programar) y *producción* (el servidor propio de Majo, en https://incidentes-ti.pamcing.me).

## 1. Mapa de producción

```mermaid
flowchart LR
    U["Profe / usuario<br/>navegador"] --> CF["Cloudflare<br/>incidentes-ti.pamcing.me<br/>HTTPS"]
    CF -- "túnel" --> TS["Tailscale<br/>100.65.109.0:8490"]
    TS --> WEB["web · Caddy 2<br/>frontend estático + /api"]
    WEB -- "/api" --> API["api · Node.js + Express 5"]
    API -- "SQL" --> DB[("MySQL 8")]
    API -- "webhook + x-webhook-secret" --> N8["n8n 2.49.8<br/>solo 127.0.0.1"]
    N8 --> QD[("Qdrant v1.20.2")]
    N8 --> GE["Google Gemini API"]
    N8 --> OA["OpenAI API"]
```

Todo corre con **Docker Compose** en un solo servidor (proyecto `gestion-incidentes-ti`). Solo la web publica un puerto; MySQL, Qdrant, n8n y la API quedan dentro de la red de Docker (n8n también en `127.0.0.1` para entrar por túnel SSH).

| Pieza | Dónde vive | Responsable |
|---|---|---|
| Web (frontend + proxy `/api`) | Contenedor `web`, Caddy 2 | Allison / Majo |
| Backend Express | Contenedor `api` | Evelyn |
| MySQL 8 | Contenedor `mysql`, volumen `datos_mysql` | Majo |
| n8n y Qdrant | Contenedores `n8n` y `qdrant` | Majo |
| Publicación | Cloudflare (HTTPS) + Tailscale hacia `100.65.109.0:8490` | Majo |
| Despliegue automático | Runners de GitHub propios, uno por repositorio; solo despliega `main` | Evelyn / Majo |

Los archivos del servidor están en [`despliegue/`](../despliegue): `docker-compose.yml`, `Caddyfile`, `env.plantilla`, `desplegar.sh`, `crear_coleccion.sh`, `configurar_n8n.sh`, los dos flujos de GitHub Actions y [`PASOS.md`](../despliegue/PASOS.md) con la instalación paso a paso. Los secretos nunca se versionan: el `.env` se crea en el servidor a partir de `env.plantilla`.

## 2. Mapa local (para programar)

| Pieza | Cómo se levanta | URL |
|---|---|---|
| MySQL | `docker compose up -d mysql` (este repo) | `127.0.0.1:3307` |
| n8n + Qdrant | `docker compose up -d n8n qdrant` (este repo) | `http://localhost:5678` · `http://localhost:6333` |
| Backend | `cd backend && npm run dev` | `http://localhost:3000/api` · Swagger `/api/docs` |
| Frontend | `docker compose up -d` (carpeta hermana del frontend) | `http://localhost:8080` |

Todo junto: `docker compose up -d --build` en este repo (5 servicios, frontend desde la carpeta hermana). El login no funciona con Live Server porque la cookie de sesión necesita el mismo dominio; usa el puerto 8080 o el sitio en línea.

## 3. Cómo se conectan (variables que unen las piezas)

| Conexión | Variable | Local | Producción |
|---|---|---|---|
| Frontend → Backend | `js/config.js` (`API_BASE_URL`) | `http://localhost:3000/api` | `/api` (Caddy lo reenvía al contenedor `api`) |
| Backend acepta al Frontend | `CORS_ORIGIN` | `http://localhost:8080` | `https://incidentes-ti.pamcing.me` |
| Backend → MySQL | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `localhost`, `3307` | `mysql`, `3306` (red de Docker) |
| Backend → n8n | `N8N_BASE_URL`, `N8N_WEBHOOK_SECRET`, `N8N_TIMEOUT_MS` | `http://localhost:5678` | `http://n8n:5678` |
| n8n → Qdrant | URL en el nodo HTTP | `http://qdrant:6333` | `http://qdrant:6333` |
| n8n → Gemini / OpenAI | Credenciales *Header Auth* | clave propia | clave propia |
| Sesión y roles | `AUTH_ENABLED`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV` | `AUTH_ENABLED=true` | `AUTH_ENABLED=true` (el compose no arranca sin él) |
| Reindexado | `RAG_LOTE_REINDEXADO`, `RAG_PAUSA_REINDEXADO_MS` | 40 y 30000 | 40 y 30000 |
| Registro abierto | `REGISTRO_PUBLICO` | `false` | `false` |

## 4. Paso a paso de producción

La guía completa está en [`despliegue/PASOS.md`](../despliegue/PASOS.md). En resumen:

1. **Servidor:** Docker y Docker Compose; carpeta `~/gestion-incidentes-ti` con el compose, el Caddyfile y el `.env` (permisos 600).
2. **Base de datos:** el primer arranque carga `database/01` a `07`. Con un volumen que ya existía, las migraciones nuevas se aplican a mano (ver sección 5).
3. **n8n:** `configurar_n8n.sh` importa las credenciales y los dos flujos (`kbIndexFlujo0001` y `ragAssistFlujo02`) y los publica; las claves de Gemini y OpenAI se escriben en n8n, nunca en el repositorio.
4. **Qdrant:** `crear_coleccion.sh` crea `kb_articulos` (768, Cosine). Luego el ADMIN pulsa **Reindexar base en IA**.
5. **Runners:** un runner por repositorio, en `~/runners/<repo>`, con el flujo `.github/workflows/desplegar.yml`. Solo `main` despliega; el backend se fusiona primero.
6. **Publicación:** túnel de Cloudflare hacia la IP de Tailscale del servidor, puerto 8490. En Cloudflare: *Browser Cache TTL* en "Respect Existing Headers" y *Always Use HTTPS*.

## 5. Detalles que evitan errores

| Tema | Qué hacer |
|---|---|
| Migración nueva con volumen existente | Los scripts de `database/` solo corren al crear el volumen. Aplicar a mano, por ejemplo la 07: `docker compose exec -T mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" gestion_incidentes_ti < database/07_articulos_catalogo.sql`. Es idempotente. |
| Orden con una migración | 1) ejecutar el `.sql` · 2) desplegar el backend · 3) desplegar el frontend |
| Flujo de n8n cambiado | Importar y publicar con la CLI: `n8n import:workflow --input=/files/workflows/02_asistente_rag.json`, `n8n publish:workflow --id=ragAssistFlujo02` y reiniciar n8n |
| Límite de embeddings de Gemini | El reindexado envía lotes de 40 artículos con 30 s de pausa (unos 90 s para 102 artículos) |
| IP real del visitante | Caddy reenvía `CF-Connecting-IP` como `X-Forwarded-For`; el backend usa `trust proxy` |
| Tamaño de las peticiones | Caddy limita el cuerpo a 2 MB y el backend responde 413 |
| Límites de peticiones | `RATE_LIMIT_API_MAX`, `RATE_LIMIT_ASISTENCIA_MAX` y `RATE_LIMIT_LOGIN_MAX` |
| Secretos | Solo en el `.env` del servidor y en las credenciales de n8n. Nunca en Git |
| Respaldo | Pendiente el respaldo diario de MySQL (`mysqldump` del volumen) |

## 6. Checklist del día de la demo
- [ ] `docker compose ps` en el servidor: `mysql`, `qdrant`, `n8n`, `api` y `web` sanos
- [ ] https://incidentes-ti.pamcing.me/api/health responde `db: up`
- [ ] Los 2 flujos de n8n están **publicados**
- [ ] Login con la cuenta ADMIN abre el Radar y la USUARIO abre Mis tickets; `/api/auth/me` devuelve `authEnabled: true`
- [ ] Avatar del asistente: "La impresora no imprime" responde con fuentes y una pregunta ajena se rechaza con amabilidad
- [ ] Plan B: capturas de las 10 pruebas en `docs/pruebas/`
