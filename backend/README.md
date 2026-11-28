# Backend · Evelyn (core) + Majo (articulos, analítica 3/5/6)

Node.js 22 + Express 5, JavaScript **ESM** (`"type": "module"`), MySQL con `mysql2/promise` y **SQL puro** parametrizado.

## Dependencias
- Producción: `express`, `mysql2`, `cors`
- Variables: `node --env-file=../.env` (nativo) · Desarrollo: `node --watch` (nativo)

## Scripts sugeridos (`package.json`)
```json
{
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch --env-file=../.env src/server.js"
  }
}
```
> Fuera de Docker usar `DB_HOST=localhost`, `DB_PORT=3307`, `N8N_BASE_URL=http://localhost:5678`.

## Estructura por capas
Ver [docs/ARQUITECTURA.md §5](../docs/ARQUITECTURA.md). Cada módulo: `routes → controller → validator → service → repository`.

| Módulo | Responsable | RF |
|---|---|---|
| `catalogos` | Evelyn | RF01 |
| `incidentes` | Evelyn | RF01 |
| `articulos` | Majo | RF02 / RF03 |
| `asistencia` | Evelyn | RF04 / RF05 |
| `historial` | Evelyn | RF08 |
| `analitica` | Evelyn (1,2,4,7 + resumen) · Majo (3,5,6) | RF06 |
| `services/n8n.client.js` | Evelyn | RF03–RF05 |

## Reglas
- SQL siempre con placeholders `?` (nunca concatenar texto del usuario).
- Ningún `console.log` de secretos ni de cuerpos completos con datos sensibles.
- Errores con `HttpError(status, code, message, details)` → middleware único.
- Transacciones con `connection.beginTransaction()` / `commit()` / `rollback()` en asistencia.
- Convertir `DECIMAL` a `Number` antes de responder.
