# n8n · Majo

| Archivo | Contenido |
|---|---|
| `workflows/01_indexacion_kb.json` | Flujo 1 · RF03 (webhook `kb-index`) |
| `workflows/02_asistente_rag.json` | Flujo 2 · RF04 + RF05 (webhook `rag-assist`) |
| `workflows/99_error_handler.json` | Error Trigger global (opcional) |
| `evaluacion/consultas_eval.json` | 12 consultas para calibrar el umbral (T36) |

Contratos y nodos: [docs/CONTRATOS_N8N.md](../docs/CONTRATOS_N8N.md)

## Importar en un n8n limpio
1. `docker compose up -d n8n qdrant` → http://localhost:5678 (crear usuario owner local).
2. **Credentials → New → Header Auth**:
   - `Gemini API Key` → Name `x-goog-api-key`, Value = tu clave de Google AI Studio.
   - `Webhook Secret` → Name `x-webhook-secret`, Value = `N8N_WEBHOOK_SECRET` del `.env`.
   - (Si se usa el nodo Google Gemini para generar: credencial *Google Gemini (PaLM) API* con la misma clave.)
3. **Workflows → Import from File** → los 3 JSON → reasignar credenciales en cada nodo HTTP/Webhook.
4. Crear la colección `kb_articulos` (768, Cosine) si no existe (ver contratos §1).
5. **Activar** ambos workflows (las URLs de producción son `/webhook/...`; las de prueba `/webhook-test/...` solo sirven con el editor abierto).
6. Desde Express: `POST /api/articulos/reindexar`.

## Antes de subir cambios
- `pinData` vacío · sin claves en el JSON · `git grep -n "AIza"` = 0 resultados.
