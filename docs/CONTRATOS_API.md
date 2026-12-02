# Contratos REST · v1 (congelados el Día 1)

> **¿Qué es un contrato?** Es el acuerdo de *cómo se piden y cómo se responden los datos* entre el frontend y el backend: ruta, qué se envía y qué llega de vuelta. Si ambas partes lo respetan, cada una puede trabajar por separado y al final todo encaja.
>
> **Versión interactiva:** [`backend/src/docs/openapi.yaml`](../backend/src/docs/openapi.yaml) (Swagger). Con el backend corriendo: **http://localhost:3000/api/docs** (tarea T37). Para verlo sin backend: pegar el archivo en https://editor.swagger.io

> Base URL: `http://localhost:3000/api` · JSON UTF-8 · fechas ISO-8601 (`2026-11-28T14:30:00`) · filtros de fecha `YYYY-MM-DD`.
> Cualquier cambio se hace por **PR** que modifique este archivo **y** `backend/src/docs/openapi.yaml`, y avise a Allison (ella consume todo).

## 0. Convenciones

### Sobre de respuesta

```json
// éxito
{ "ok": true, "data": {}, "meta": {} }
// error
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "Texto para mostrar al usuario", "details": [ { "field": "titulo", "message": "Mínimo 5 caracteres" } ] } }
```

| HTTP | `error.code` | Cuándo |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Body o query inválido (incluye descripción vacía en asistencia) |
| 404 | `NOT_FOUND` | Recurso inexistente |
| 409 | `CONFLICT` | Respuesta ya calificada |
| 422 | `INVALID_REFERENCE` | `categoria_id` / `usuario_id` inexistente |
| 500 | `INTERNAL_ERROR` | Error no controlado (sin stack en producción) |
| 502 | `UPSTREAM_ERROR` | n8n no disponible en reindexación |
| 503 | `DB_UNAVAILABLE` | Health check sin BD |

### Objetos

```json
// incidente
{
  "id": 151, "titulo": "Sin acceso a internet en piso 2",
  "descripcion": "El Wi-Fi conecta pero no navega desde las 8:00",
  "categoria": { "id": 3, "nombre": "Conectividad" },
  "prioridad": "Alta", "estado": "Abierto",
  "fecha_creacion": "2026-11-28T08:15:00", "fecha_resolucion": null,
  "usuario": { "id": 4, "nombre": "Carlos Pérez", "area": "Contabilidad" }
}
// articulo
{
  "id": 7, "titulo": "Equipo conectado al Wi-Fi sin navegación",
  "problema": "...", "sintomas": "...", "causa": "...", "solucion": "...",
  "categoria": { "id": 3, "nombre": "Conectividad" },
  "fecha_publicacion": "2026-09-10T10:00:00", "estado": "Activo", "verificado": true,
  "indexado_en": "2026-11-29T11:02:10"
}
```

---

## 1. Salud y catálogos (Evelyn)

| Método | Ruta | Respuesta 200 |
|---|---|---|
| GET | `/health` | `{ ok:true, data:{ status:"up", db:"up" } }` (503 si BD caída) |
| GET | `/categorias` | `data: [{ id, nombre, descripcion }]` |
| GET | `/usuarios` | `data: [{ id, nombre, correo, area }]` |

Constantes que el frontend puede tener fijas: prioridades `["Baja","Media","Alta","Crítica"]`, estados `["Abierto","En revisión","En proceso","Demorado","Resuelto","Cerrado"]` (migración `06_tickets_kanban.sql`).

## 2. RF01 · Incidentes (Evelyn)

### GET `/incidentes`
Query (todos opcionales): `categoria_id`, `prioridad`, `estado`, `fecha_inicio`, `fecha_fin`, `q` (busca en título/descripción), `page` (1), `limit` (20, máx 100). Orden: `fecha_creacion DESC`.

```json
{ "ok": true, "data": [ /* incidentes */ ], "meta": { "page": 1, "limit": 20, "total": 37, "totalPages": 2 } }
```
`meta.total` es el número que se compara con el SQL en la **Prueba 4**.

### GET `/incidentes/:id` → `data: incidente` · 404

### POST `/incidentes`
```json
{ "titulo": "Sin acceso a internet en piso 2", "descripcion": "El Wi-Fi conecta pero no navega", "categoria_id": 3, "prioridad": "Alta", "usuario_id": 4 }
```
Reglas: `titulo` 5–180 caracteres (trim); `descripcion` obligatoria, no solo espacios, ≤ 5000; `prioridad` ∈ lista; `estado` opcional (default `Abierto`); categoría y usuario deben existir (422). `fecha_creacion` la pone la BD. → **201** `data: incidente`.

### PATCH `/incidentes/:id/estado` (dueño o admin)
```json
{ "estado": "En revisión", "comentario": "Opcional, hasta 1000 caracteres" }
```
Reglas por rol (`backend/src/utils/transiciones.js`):

| Rol | Desde | Hacia |
|---|---|---|
| USUARIO dueño | `Abierto` | `En revisión` (enviar a soporte; es su único cambio de estado) |
| ADMIN | cualquiera | `En revisión`, `Demorado` o `Resuelto` (excepto el actual) |

Entrar a una de esas tres columnas fija `enviado_soporte_en`. `Resuelto` → `fecha_resolucion = NOW()`; volver a `En revisión`/`Demorado` → `NULL`. Mismo estado → **409** `CONFLICT`; transición no permitida → **422** `INVALID_TRANSITION` (`details[0].message` lista los permitidos); ticket ajeno → **403**. → 200 `data: incidente`.

Todo incidente trae además `enviado_soporte` (booleano) y `enviado_soporte_en` (fecha o `null`). En la vista del usuario: `Abierto` sin enviar = **Sin enviar**; la semilla histórica `En proceso` se lee como En revisión y `Cerrado` como Resuelto.

## 2.1 Tickets, Kanban, radar e historial (Evelyn)

| Método | Ruta | Quién | Body / query | Respuesta |
|---|---|---|---|---|
| PUT | `/incidentes/:id` | dueño · admin (cualquier estado) | al menos uno de `titulo`, `descripcion`, `categoria_id`, `prioridad` | 200 `data: incidente` |
| DELETE | `/incidentes/:id` | dueño · admin | — | 200 `data: { id, eliminado: true }` |
| GET | `/incidentes/:id/eventos` | dueño · admin | — | 200 `data: [evento]` (antiguo → reciente) |
| POST | `/incidentes/:id/comentarios` | dueño · admin | `{ comentario }` (1–1000) | 201 `data: evento` |
| GET | `/incidentes/tablero` | todos (USUARIO: los suyos) | `categoria_id?`, `prioridad?` | 200 `data: { resumen, columnas }` |
| GET | `/incidentes/radar` | todos (USUARIO: los suyos) | `categoria_id?` | 200 `data: { total, items:[incidente + horas_abierto], resumen }` |
| GET | `/consultas` | todos (USUARIO: las suyas) | `limit?` (50, máx 100) | 200 `data: [{ consulta_id, incidente:{id,titulo}, pregunta, fecha_consulta, estado, respuesta_id, puntuacion }]` |

Tablero (solo tickets enviados a soporte):
```json
{ "resumen": { "enviados_soporte": 9, "en_revision": 3, "demorados": 3, "resueltos": 3, "porcentaje_resueltos": 33 },
  "columnas": [ { "estado": "En revisión", "total": 3, "items": [ /* incidentes */ ] },
                { "estado": "Demorado", "total": 3, "items": [] }, { "estado": "Resuelto", "total": 3, "items": [] } ] }
```
Dentro de cada columna: prioridad (Crítica primero) y fecha de envío.

Evento del historial:
```json
{ "id": 12, "incidente_id": 151, "tipo": "ESTADO", "estado_anterior": "Abierto", "estado_nuevo": "En revisión",
  "comentario": null, "fecha": "2026-12-01T08:20:00", "usuario": { "id": 3, "nombre": "Diana Morales", "rol": "USUARIO" } }
```
`tipo` ∈ `CREADO`, `EDITADO`, `ESTADO`, `COMENTARIO`.

Radar: tickets no resueltos; `resumen = { por_prioridad: { "Crítica": 2, "Alta": 0, "Media": 0, "Baja": 1 }, por_categoria: [{ nombre, total }] }`.

**Flujo del frontend al registrar:** `POST /incidentes` → con el `id`, `POST /incidentes/:id/asistencia` (orientación de n8n en el chat) → el usuario decide "Enviar a soporte".

## 2.2 Admin · usuarios (solo ADMIN)

| Método | Ruta | Body / query | Respuesta |
|---|---|---|---|
| GET | `/admin/usuarios` | `q?`, `rol?`, `activo?` | 200 `data: [{ id, nombre, correo, area, rol, activo, total_incidentes }]` |
| POST | `/admin/usuarios` | `{ nombre, correo, area, password, rol?="USUARIO" }` | 201 · 409 correo repetido |
| PATCH | `/admin/usuarios/:id` | al menos uno de `nombre`, `area`, `rol`, `activo`, `password` | 200 · 404 · 422 `SELF_LOCKOUT` |
| DELETE | `/admin/usuarios/:id` | — | 200 `{ id, eliminado }` · 409 si tiene tickets (desactivarlo) · 422 `SELF_LOCKOUT` |

Roles: `ADMIN` y `USUARIO`. Login de una cuenta con `activo = 0` → **403** `ACCOUNT_DISABLED`.

**Analítica (`/analitica/*`)**: solo lectura para cualquier sesión (la pestaña Análisis del usuario muestra totales globales). `/articulos` y `/articulos/reindexar` siguen siendo solo ADMIN.

## 3. RF02 · Base de conocimiento (Majo)

| Método | Ruta | Body / Query | Respuesta |
|---|---|---|---|
| GET | `/articulos` | `estado`, `verificado` (`true`/`false`), `categoria_id`, `q` | 200 `data:[articulo]` |
| GET | `/articulos/:id` | — | 200 / 404 |
| POST | `/articulos` | `{ titulo, problema, sintomas, causa, solucion, categoria_id?, estado?="Borrador", verificado?=false }` | 201 + `meta.indexacion` |
| PUT | `/articulos/:id` | mismo body | 200 + `meta.indexacion` |
| PATCH | `/articulos/:id/estado` | `{ estado, verificado? }` | 200 + `meta.indexacion` |
| POST | `/articulos/reindexar` *(Evelyn)* | — | 200 `data:{ indexados, eliminados, errores:[] }` · 502 |

`meta.indexacion`: `"ok"` (indexado o eliminado en Qdrant), `"pendiente"` (n8n falló, el artículo sí se guardó), `"no_aplica"` (no está activo y verificado y nunca estuvo en Qdrant; no se llama a n8n).
`indexado_en` tiene fecha mientras el artículo está en Qdrant y vuelve a `null` al eliminarse. Si queda `"pendiente"`, se reintenta editando el artículo o con `/articulos/reindexar`.
`PATCH /articulos/:id/estado`: si no se envía `verificado`, se conserva.
Validación: título 5–200; problema, síntomas, causa y solución obligatorios no vacíos (hasta 5000 caracteres).
`PUT`: si no se envían `categoria_id`, `estado` o `verificado`, se conservan los actuales (`categoria_id: null` quita la categoría). Una categoría inexistente responde 422 `INVALID_REFERENCE`.

## 4. RF04/RF05 · Asistencia inteligente (Evelyn)

### POST `/incidentes/:id/asistencia`
```json
{ "pregunta": "¿Qué pasos sigo para recuperar la navegación?" }
```
- `pregunta` opcional. Texto enviado al RAG = título + descripción + pregunta.
- **Si la descripción del incidente está vacía o la pregunta enviada es solo espacios → 400 `VALIDATION_ERROR`, NO se crea consulta y NO se llama a n8n (Prueba 7).**
- Siempre que se crea la consulta se responde **201** y el resultado va en `data.estado`.

**201 · Respondida**
```json
{
  "ok": true,
  "data": {
    "consulta_id": 31, "incidente_id": 151, "estado": "Respondida",
    "pregunta": "¿Qué pasos sigo para recuperar la navegación?",
    "fecha_consulta": "2026-11-30T10:02:11",
    "respuesta": {
      "id": 22,
      "solucion_sugerida": "Renovar la concesión DHCP y validar el DNS asignado [Artículo #7].",
      "pasos": ["Ejecutar ipconfig /release y /renew [Artículo #7]", "Verificar DNS ... [Artículo #12]"],
      "fecha_respuesta": "2026-11-30T10:02:15"
    },
    "fuentes": [
      { "articulo_id": 7,  "titulo": "Equipo conectado al Wi-Fi sin navegación", "similitud": 0.8123 },
      { "articulo_id": 12, "titulo": "Fallo de resolución DNS", "similitud": 0.7441 },
      { "articulo_id": 3,  "titulo": "IP duplicada en la red", "similitud": 0.6912 }
    ],
    "mensaje": null
  }
}
```

**201 · Sin resultados** → `estado: "Sin resultados"`, `respuesta: null`, `fuentes: []`, `mensaje: "No hay artículos verificados con relevancia suficiente para este incidente. Se recomienda escalar y documentar la solución."`

**201 · Error** → `estado: "Error"`, `respuesta: null`, `fuentes: []`, `mensaje: "El servicio de asistencia no está disponible en este momento. Intente nuevamente."`

### POST `/asistente/pregunta` · Asistente del avatar (Majo)
Pregunta libre, sin incidente. Responde solo con la base de conocimiento de la empresa (n8n + Qdrant) y no se guarda en `consultas_ia`. Requiere sesión; mismo límite que la asistencia (30 cada 15 min).
```json
{ "pregunta": "El Wi-Fi conecta pero no navega" }
```
`pregunta` texto de 2 a 500 caracteres (**400** si no). → **200** `data: { estado, pregunta, respuesta: { solucion_sugerida, pasos[] } | null, fuentes: [{ articulo_id, titulo, similitud }], mensaje }`.
- `Respondida`: con fuentes si salió de la base de conocimiento; un saludo o un agradecimiento se contestan con calidez, sin fuentes.
- `Sin resultados`: no hay información verificada o la solicitud es ajena a la empresa, dañina u ofensiva. `mensaje` explica con cortesía lo que sí puede hacer.
- `Error`: n8n no respondió; `mensaje` cordial sin detalles técnicos.

## 5. RF08 · Historial y calificación (Evelyn)

### GET `/incidentes/:id/consultas`
```json
{ "ok": true, "data": [ {
  "consulta_id": 31, "pregunta": "...", "fecha_consulta": "2026-11-30T10:02:11", "estado": "Respondida",
  "respuesta": { "id": 22, "solucion_sugerida": "...", "pasos": ["..."], "fecha_respuesta": "..." },
  "fuentes": [ { "articulo_id": 7, "titulo": "...", "similitud": 0.8123 } ],
  "calificacion": { "puntuacion": 4, "comentario": "Funcionó", "fecha_calificacion": "..." }
} ] }
```
Orden: más reciente primero. `respuesta` y `calificacion` pueden ser `null`.

### GET `/consultas/:id` → mismo objeto de una consulta.

### POST `/respuestas/:id/calificacion`
```json
{ "puntuacion": 4, "comentario": "Los pasos 1 y 2 resolvieron el problema" }
```
`puntuacion` entero 1–5 (400 si no). `comentario` opcional ≤ 500. 404 si la respuesta no existe. **409** si ya está calificada. → 201 `data:{ id, respuesta_id, puntuacion, comentario, fecha_calificacion }`.

## 6. RF06/RF07 · Analítica

**Query común** (todas opcionales): `fecha_inicio`, `fecha_fin` (incluye todo el día), `categoria_id`, `prioridad`. Filtra por `fecha_creacion` del incidente.

| Ruta | Ind | Responsable | `data` |
|---|---|---|---|
| `/analitica/resumen` | KPIs | Evelyn | `{ total, resueltos, tasa_resolucion_pct, promedio_horas, categoria_top:{ nombre, total, porcentaje } }` |
| `/analitica/por-periodo` | 1 | Evelyn | `[{ periodo:"2026-09", incidentes, porcentaje }]` · `meta:{ total }` |
| `/analitica/por-categoria` | 2 | Evelyn | `[{ categoria_id, categoria, frecuencia, porcentaje }]` |
| `/analitica/tendencia?granularidad=semana\|dia` | 3 | Majo | `[{ periodo:"2026-W40" \| "2026-10-01", inicio:"2026-09-28", total, variacion }]` |
| `/analitica/tasa-resolucion` | 4 | Evelyn | `{ total, resueltos, pendientes, tasa_resolucion_pct }` |
| `/analitica/tiempo-resolucion` | 5 | Majo | `[{ categoria, resueltos, promedio_horas, min_horas, max_horas }]` |
| `/analitica/categoria-recurrente` | 6 | Majo | `{ top:{ categoria, total, porcentaje }, problemas:[{ categoria, problema, ocurrencias, porcentaje_en_categoria }] }` |
| `/analitica/por-prioridad` | 7 | Evelyn | `[{ prioridad, frecuencia, porcentaje }]` orden Crítica → Baja |

Todos los porcentajes con 2 decimales (`42.67`), horas con 2 decimales. Valores numéricos como **number** (no string): convertir `DECIMAL` de mysql2 con `Number()`.
