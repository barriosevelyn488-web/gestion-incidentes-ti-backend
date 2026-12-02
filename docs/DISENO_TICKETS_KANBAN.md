# Diseño · Tickets, Kanban, Radar y Gestión de usuarios (backend)

> Autora: Evelyn Barrios · 01/12/2026 · Ramas `feature/backend-tickets-kanban` (backend) y `feature/frontend-tickets-kanban` (frontend)
> Alineado con el diseño final **PULSO** (vista Usuario y vista Admin).

## 1. Intención

La aplicación pasa de "lista de incidentes" a **gestión de tickets de soporte** con dos vistas:

- **Usuario** (Radar · Mis tickets · Análisis · Historial): registra un ticket en una ventana, lo ve en el radar según su prioridad, recibe la orientación del asistente RAG (n8n) en el chat de la esquina, puede editarlo o borrarlo, **enviarlo a soporte** y ver cómo avanza (Sin enviar → En revisión → Demorado / Resuelto).
- **Admin** (Radar · Tablero kanban · Usuarios · Análisis · Conocimiento): radar de todos los tickets activos, **tablero Kanban de 3 columnas** donde mover una tarjeta cambia el estado que ve el usuario, comentarios de soporte y **gestión de usuarios**.

## 2. Objetivos, fuera de alcance y anti-objetivos

**Objetivos**

1. Ciclo de vida del ticket con los estados del diseño y reglas de transición por rol.
2. CRUD del ticket propio, historial del ticket y comentarios de soporte.
3. Endpoints de **Kanban** (con los KPIs del panel) y **Radar**.
4. Gestión de usuarios para el admin y bloqueo de cuentas desactivadas.
5. Historial de asistencias del usuario y analítica en solo lectura para cualquier sesión.
6. Contrato en Swagger, Bruno y `CONTRATOS_API.md`, con pruebas `node:test`.

**Fuera de alcance**: CRUD de categorías, asignación de técnico, rol "Técnico" (se quitó del diseño), cambios en los flujos de n8n (los hace Majo), disparar n8n desde el backend al crear.

**Anti-objetivos**: romper la semilla, la analítica o las pruebas P01–P10; renombrar o quitar estados existentes; dejar inconsistente `fecha_resolucion`.

## 3. Restricciones

- Express ESM por capas, MySQL 8 con `mysql2/promise` y SQL puro; producción en un servidor propio con Docker.
- `docker-compose` ejecuta los `.sql` de `database/` en orden alfabético: la migración es `06_…sql`.
- Pruebas con inyección de dependencias (modelos falsos). `AUTH_ENABLED=false` = modo abierto (todo como admin).

## 4. Enfoques evaluados

| Enfoque | A favor | En contra |
|---|---|---|
| **A. Máquina de estados central + n8n desde el frontend** (elegido) | Una sola regla; reutiliza el asistente ya probado; crear es rápido. | El frontend hace dos llamadas al registrar. |
| B. Endpoints por acción | Claro en Swagger. | Reglas repartidas; el Kanban igual necesita uno genérico. |
| C. El backend dispara n8n al crear | Una llamada menos. | En Vercel el proceso puede cortarse tras responder; en síncrono tarda 10–20 s o falla si n8n cae. |

## 5. Modelo de datos · `database/06_tickets_kanban.sql`

1. Estados nuevos (solo se agregan): `ENUM('Abierto','En revisión','En proceso','Demorado','Resuelto','Cerrado')`. `En proceso` y `Cerrado` quedan para la semilla histórica.
2. `chk_incidentes_resolucion` recreado: `Resuelto/Cerrado` ⇒ `fecha_resolucion` no nula; los demás ⇒ `NULL`.
3. `incidentes.enviado_soporte_en DATETIME NULL` (+ `CHECK >= fecha_creacion` e índice `(enviado_soporte_en, estado)`). `NULL` = **Sin enviar**. El Kanban solo muestra tickets con este valor, así la semilla histórica no lo llena.
4. `usuarios.activo TINYINT(1) DEFAULT 1`.
5. Tabla `incidente_eventos` (historial): `tipo ∈ CREADO, EDITADO, ESTADO, COMENTARIO`, estados anterior/nuevo, comentario, usuario y fecha; `ON DELETE CASCADE` con el ticket.

## 6. Ciclo de vida y reglas

```
Usuario registra → Abierto (Sin enviar) ── el frontend pide la orientación a n8n (chat)
   └─ "Enviar a soporte" → En revisión   (marca enviado_soporte_en; entra al Kanban)
Kanban admin: En revisión ⇄ Demorado ⇄ Resuelto
```

| Rol | Desde | Hacia |
|---|---|---|
| USUARIO dueño | `Abierto` | `En revisión` (único cambio del usuario: "el estado lo actualiza soporte") |
| ADMIN | cualquiera | `En revisión`, `Demorado` o `Resuelto` (excepto el actual) |

- Mismo estado → `409 CONFLICT`; transición no permitida → `422 INVALID_TRANSITION`; ticket ajeno → `403`.
- Entrar a una columna del Kanban fija `enviado_soporte_en` (si no lo tenía). Cambio, envío y evento van en **una transacción**.
- El dueño puede **editar y borrar** su ticket en cualquier estado (decisión de Evelyn); cada edición queda en el historial.
- En las vistas, la semilla histórica se lee así: `En proceso` → En revisión, `Cerrado` → Resuelto.

## 7. Endpoints

| Método y ruta | Quién | Qué hace |
|---|---|---|
| `POST /incidentes` | todos | Igual que antes + evento `CREADO`. |
| `PUT /incidentes/:id` | dueño · admin | Edita `titulo`, `descripcion`, `categoria_id`, `prioridad`. Evento `EDITADO`. |
| `DELETE /incidentes/:id` | dueño · admin | Borra el ticket (consultas IA y eventos en cascada). |
| `PATCH /incidentes/:id/estado` | dueño · admin | Body `{estado, comentario?}`; aplica §6. |
| `GET /incidentes/:id/eventos` | dueño · admin | Historial del ticket. |
| `POST /incidentes/:id/comentarios` | dueño · admin | Comentario visible para ambos. |
| `GET /incidentes/tablero` | todos (USUARIO: los suyos) | `{ resumen: {enviados_soporte, en_revision, demorados, resueltos, porcentaje_resueltos}, columnas: [{estado, total, items}] }` con En revisión, Demorado, Resuelto. |
| `GET /incidentes/radar` | todos (USUARIO: los suyos) | Tickets no resueltos + `horas_abierto` + resumen por prioridad y categoría. |
| `GET /consultas` | todos (USUARIO: las suyas) | Historial de asistencias de todos los tickets: fecha, incidente, estado y puntuación. |
| `GET /analitica/*` | cualquier sesión | Solo lectura; la pestaña "Análisis" del usuario muestra totales globales. |
| `GET/POST /admin/usuarios`, `PATCH/DELETE /admin/usuarios/:id` | ADMIN | Listar, crear (con contraseña), editar rol/activo/contraseña, borrar solo si no tiene tickets (si tiene → 409, desactivar). |

Un admin no puede desactivarse, quitarse el rol ni borrarse a sí mismo (`422 SELF_LOCKOUT`). Login de cuenta desactivada → `403 ACCOUNT_DISABLED`.

Los incidentes devuelven además `enviado_soporte` (booleano) y `enviado_soporte_en`.

## 8. Pendiente para n8n (Majo)

- El chat del diseño muestra artículos "Inactivo · excluido" y "Bajo el umbral". Hoy Qdrant ya los filtra antes de responder; para mostrarlos, el Flujo 2 tendría que devolver también los descartados.
- El flujo debe estar publicado y accesible para que el chat responda (local: estado `Error` con botón Reintentar).

## 9. Pruebas

- `npm test`: 97/97 (máquina de estados, permisos por rol, envío a soporte, tablero y KPIs, radar, historial, usuarios, login desactivado).
- Recorrido completo contra MySQL 8 real con la semilla 01–06 y la interfaz en el navegador (usuario y admin).

## 10. Entrega

1. Aplicar `06_tickets_kanban.sql` una vez en la base de producción (por el cliente `mysql` del contenedor, UTF-8).
2. Merge de los PR de backend y frontend a `dev`, luego `dev → main`; el runner del servidor despliega el backend.
