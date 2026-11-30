# Plataforma de Gestión de Incidentes TI con Analítica de Datos y Asistente RAG

> Proyecto Campuslands · Ruta Node.js · Entrega: martes 01/12/2026
> Equipo: **Allison** (Frontend) · **Evelyn** (Backend Express + orquestación + Docker) · **Majo** (n8n + Qdrant + Gemini + RF02)

Aplicación web para centralizar incidentes de soporte TI, analizar su historial con **SQL real** y sugerir soluciones con **IA fundamentada** (embeddings + búsqueda semántica + RAG) usando únicamente artículos verificados de la base de conocimiento.

> [!NOTE]
> Este README es el **esqueleto inicial**. La tarea T44 (Día 4) lo completa con capturas, resultados reales y comandos verificados.

---

## 1. Adaptaciones aprobadas respecto al documento original

| Documento original | Implementación del equipo | Motivo |
|---|---|---|
| Spring Boot + JPA | **Node.js + Express (JavaScript ESM)** + `mysql2/promise` con **SQL puro** | Ruta Node.js de Campuslands ("Backend: Según ruta") |
| PostgreSQL o MySQL | **MySQL 8.0** | Permitido por el documento; el equipo lo domina con MySQL Workbench (diagrama EER) |
| OpenRouter | **Google Gemini API** (`gemini-embedding-2` a 768 dimensiones + modelo de chat Gemini) | Indicación del trainer |
| Swagger o Postman | **Colección Postman** con ejemplos | Herramienta vista en clase |

Todo lo demás se conserva: frontend HTML/CSS/JS, Qdrant, n8n, RAG, analítica SQL + gráficos JS y Docker Compose.

## 2. Arquitectura

```mermaid
flowchart TD
    FE["Frontend · HTML + CSS + JS + Chart.js (nginx :8080)"] -->|"REST JSON /api"| BE["Backend · Node.js + Express (:3000)"]
    BE -->|"SQL puro (mysql2)"| DB[("MySQL 8 · datos + analítica (:3307)")]
    BE -->|"Webhooks + x-webhook-secret"| N8N["n8n (:5678) · Flujo 1 indexación · Flujo 2 RAG"]
    N8N -->|"embedContent / generación"| GEM["Google Gemini API"]
    N8N -->|"upsert / search / delete"| QD[("Qdrant (:6333) · colección kb_articulos 768 Cosine")]
```

**Regla de oro:** el frontend **solo** habla con Express. Nunca llama a n8n, Qdrant ni Gemini.

Detalle completo: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)

## 3. Repositorios del proyecto

El proyecto vive en **dos repositorios** que se conectan por la API REST (contratos en `docs/`):

| Repositorio | Responsables | Contenido |
|---|---|---|
| [gestion-incidentes-ti-frontend](https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend) | Allison | HTML, CSS, JS (ESM), Chart.js, mocks, nginx |
| **gestion-incidentes-ti-backend** (este) | Evelyn + Majo | Express, MySQL, n8n, Docker Compose de todo el sistema, documentación técnica |

```
gestion-incidentes-ti-backend/
├── backend/       → Evelyn    · Express por capas routes → validators → controllers → services → models (Majo: articulos, indexacion, tendencias)
├── database/      → Evelyn (esquema) · Majo (semillas) · ambas (consultas analíticas)
├── n8n/           → Majo      · workflows JSON exportados + evaluación RAG
├── docs/          → Equipo    · contratos (fuente de verdad para el frontend), arquitectura, pruebas, informe, diagramas, Postman
├── docker-compose.yml         · levanta mysql, qdrant, n8n, backend y el frontend (repo hermano)
├── .env.example               · variables documentadas (sin secretos)
├── AI_USAGE.md                · uso de IA (obligatorio)
└── CONTRIBUTING.md            · ramas, commits, PRs y ciclo diario
```

## 4. Requerimientos → dónde se implementan

| RF | Descripción | Backend | Frontend | n8n |
|---|---|---|---|---|
| RF01 | Gestión de incidentes | `routes|controllers|services/incidentes`, `models/incidente` (Evelyn) | `pages/incidentes.html` | — |
| RF02 | Base de conocimiento | `*/articulos`, `models/articulo` (Majo) | `pages/conocimiento.html` | — |
| RF03 | Embeddings | `services/indexacion` + `clients/n8n.client.js` (Majo/Evelyn) | botón Reindexar | Flujo 1 `kb-index` |
| RF04 | Búsqueda semántica | `services/asistencia.service.js` (Evelyn) | panel asistente | Flujo 2 `rag-assist` |
| RF05 | Asistente RAG | `services/asistencia.service.js` (Evelyn) | panel asistente | Flujo 2 |
| RF06 | Análisis de datos | `*/analitica` (Evelyn) · `*/tendencias` (Majo) + `database/analitica/*.sql` | — | — |
| RF07 | Dashboard | — | `index.html` + Chart.js | — |
| RF08 | Historial y evaluación | `*/historial` (Evelyn) | historial + estrellas | — |

## 5. Puesta en marcha

**Producción** (lo que abre el profe): frontend y backend en **Vercel**, MySQL en **Aiven**, n8n + Qdrant con el **repo base del profe** publicado con **ngrok**. Guía completa: [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

**Local** (todo en tu PC):

```bash
# Los dos repos deben quedar como carpetas hermanas
mkdir incidentes-ti && cd incidentes-ti
git clone https://github.com/barriosevelyn488-web/gestion-incidentes-ti-backend.git
git clone https://github.com/barriosevelyn488-web/gestion-incidentes-ti-frontend.git
cd gestion-incidentes-ti-backend
cp .env.example .env          # completar valores reales (nunca subir .env)
docker compose up -d --build  # mysql, qdrant, n8n, backend y frontend (../gestion-incidentes-ti-frontend)
# n8n → http://localhost:5678 → importar n8n/workflows/*.json y crear credenciales (ver n8n/README.md)
curl -X POST http://localhost:3000/api/articulos/reindexar
# App → http://localhost:8080
```

## 6. Documentación

| Documento | Contenido |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Flujo Git, convención de commits, PRs, ciclo diario |
| [docs/ESTRUCTURA.md](docs/ESTRUCTURA.md) | **Árbol de archivos con dueña de cada uno** |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Componentes, decisiones (ADR), secuencias, estructura por capas |
| [backend/src/docs/openapi.yaml](backend/src/docs/openapi.yaml) | Swagger (también en http://localhost:3000/api/docs) |
| [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md) | **Local y producción: Aiven, Vercel, n8n + ngrok, conexión de todas las partes** |
| [docs/CONTRATOS_API.md](docs/CONTRATOS_API.md) | Endpoints REST con ejemplos JSON |
| [docs/CONTRATOS_N8N.md](docs/CONTRATOS_N8N.md) | Webhooks Express ↔ n8n, Gemini y Qdrant |
| [docs/MODELO_DATOS.md](docs/MODELO_DATOS.md) | 8 entidades, reglas de integridad e índices |
| [docs/DATOS_SEMILLA.md](docs/DATOS_SEMILLA.md) | Reglas de los datos iniciales |
| [docs/ANALITICA.md](docs/ANALITICA.md) | 7 indicadores, fórmulas y patrón de filtros |
| [docs/EVALUACION_RAG.md](docs/EVALUACION_RAG.md) | Calibración y justificación del umbral |
| [docs/PRUEBAS.md](docs/PRUEBAS.md) | 10 pruebas funcionales con evidencias |
| [docs/INFORME_ANALITICA.md](docs/INFORME_ANALITICA.md) | Informe de análisis de datos |
| [AI_USAGE.md](AI_USAGE.md) | Uso de inteligencia artificial |

## 7. Equipo

| Integrante | Rol | Carpetas principales |
|---|---|---|
| Allison | Frontend completo (RF01, RF02, RF05/RF08 UI, RF07) | repo `gestion-incidentes-ti-frontend` |
| Evelyn | Backend core, BD, orquestación Express ↔ n8n, analítica 1/2/4/7, Docker | `backend/`, `database/01_schema.sql`, `docker-compose.yml` |
| Majo | n8n + Qdrant + Gemini (RF03–RF05), RF02 backend, semillas, analítica 3/5/6 | `n8n/`, `backend/src/*/articulos*`, `tendencias*`, `database/0[2-4]_seed_*.sql` |
