# n8n · Majo

| Archivo | Contenido |
|---|---|
| `workflows/01_indexacion_kb.json` | Flujo 1 · RF03 (webhook `kb-index`) |
| `workflows/02_asistente_rag.json` | Flujo 2 · RF04 + RF05 (webhook `rag-assist`) |
| `evaluacion/consultas_eval.json` | 12 consultas para calibrar el umbral (T36) |

No se incluye `99_error_handler.json` (era opcional): cada flujo responde sus propios errores.

Contratos y nodos: [docs/CONTRATOS_N8N.md](../docs/CONTRATOS_N8N.md)

## Importar en un n8n limpio

1. Preparar el entorno (sección siguiente): contenedores, colección y las dos credenciales.
2. Crear un flujo vacío, abrir el menú de tres puntos, elegir **Import from file** y cargar cada JSON.
3. Reasignar las credenciales, porque en cada instalación tienen un identificador distinto:

   | Flujo | Nodo | Credencial |
   |---|---|---|
   | 1 | Webhook KB Index | `Webhook Secret` |
   | 1 | Gemini Embedding | `Gemini API Key` |
   | 2 | Webhook RAG | `Webhook Secret` |
   | 2 | Gemini Embedding consulta | `Gemini API Key` |
   | 2 | OpenAI genera | `OpenAI API Key` |

4. Publicar (activar) los dos flujos. Las URL de producción son `/webhook/...`; las de `/webhook-test/...` solo sirven con el editor abierto.
5. Indexar la base de conocimiento: `POST /api/articulos/reindexar` (deben quedar 22 puntos).

Los flujos leen `QDRANT_URL`, `QDRANT_COLLECTION` y `OPENAI_CHAT_MODEL` (opcional) del entorno de n8n, y necesitan `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`. `docker-compose.yml` define `QDRANT_URL`, `QDRANT_COLLECTION` y el acceso al entorno; no pasa `OPENAI_CHAT_MODEL`, así que para cambiar de modelo hay que añadirlo en el servicio de n8n.

## Preparar el entorno local (T12)

1. En la raíz del repo, antes del primer arranque, crear `.env` con `N8N_ENCRYPTION_KEY` y `N8N_WEBHOOK_SECRET` propios (valores largos y aleatorios). Si la clave de cifrado cambia después, n8n no puede leer las credenciales guardadas.
2. `docker compose up -d qdrant n8n`.
3. Crear la colección e índice con las dos peticiones de [CONTRATOS_N8N.md](../docs/CONTRATOS_N8N.md), sección 1.
4. En n8n, crear las credenciales Header Auth con estos nombres exactos: `Gemini API Key` (*Name* `x-goog-api-key`), `OpenAI API Key` (*Name* `Authorization`, *Value* `Bearer` y la clave) y `Webhook Secret`.

Evidencias: [colección](../docs/pruebas/T12_coleccion_qdrant.txt) y [embedding de 768](../docs/pruebas/T12_embedding.txt).

## Antes de subir cambios
- `pinData` vacío y sin claves en el JSON: `git grep -nI "AIza[0-9A-Za-z_-]\{10,\}"` no debe devolver nada.
