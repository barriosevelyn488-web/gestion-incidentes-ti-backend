# Diseño · Tickets, Kanban, Radar y Gestión de usuarios (backend)

> Autora: Evelyn Barrios · 01/12/2026 · Rama `feature/backend-tickets-kanban`

## 1. Intención

La aplicación pasa de "lista de incidentes" a **gestión de tickets de soporte** con dos vistas:

- **Usuario**: registra un ticket en una ventana, lo ve en su radar según la prioridad, recibe la respuesta del asistente RAG (n8n) en un chat en la esquina, puede editar o borrar su ticket mientras está abierto, **enviarlo a soporte** y ver cómo avanza (en revisión, en proceso, en espera, resuelto).
- **Admin (soporte)**: radar de todos los tickets activos, **tablero Kanban** donde mover una tarjeta cambia el estado que ve el usuario, comentarios de soporte en el ticket y **gestión de usuarios**.

Este documento cubre **solo el backend**. El frontend (diseño PULSO) lo construyen después Allison y Majo (apartado del admin) consumiendo estos contratos.

## 2. Objetivos, fuera de alcance y anti-objetivos

**Objetivos**

1. Ciclo de vida del ticket con estados nuevos y reglas de transición por rol.
2. CRUD del ticket propio (editar y borrar mientras esté `Abierto`).
3. Historial del ticket (cambios de estado, ediciones y comentarios de soporte).
4. Endpoints de **Kanban** y **Radar** listos para pintar.
5. Gestión de usuarios para el admin (listar, crear, editar, cambiar rol, activar/desactivar).
6. Contrato documentado en Swagger, Bruno y `CONTRATOS_API.md`, con pruebas `node:test`.

**Fuera de alcance**

- Cualquier cambio en el frontend.
- CRUD de categorías y asignación de técnico.
- Que el backend dispare n8n al crear el ticket (lo hace el frontend, ver §4).
- Cambios en los flujos de n8n.

**Anti-objetivos** (aunque funcione, sería un fracaso si…)

- Rompe la semilla, la analítica o las pruebas P01–P10 de Majo.
- Renombra o quita estados existentes (`Abierto`, `En proceso`, `Resuelto`, `Cerrado`).
- Deja inconsistente `fecha_resolucion` (la restricción `CHECK` del esquema).

## 3. Restricciones

- Express ESM por capas (`routes → validators → controllers → services → models`), MySQL 8 con `mysql2/promise` y SQL puro.
- Producción en Vercel (funciones serverless) y Aiven MySQL: la migración se aplica a mano en Aiven.
- `docker-compose` monta `database/` en `docker-entrypoint-initdb.d`: los `.sql` de la raíz se ejecutan en orden alfabético, así que la migración nueva se llama `06_…sql`.
- Las pruebas usan inyección de dependencias (modelos falsos), sin base de datos real.
- `AUTH_ENABLED=false` mantiene el "modo abierto" (todo permitido como admin) para no romper las pruebas existentes.

## 4. Enfoques evaluados

| Enfoque | Qué es | A favor | En contra |
|---|---|---|---|
| **A. Máquina de estados central + n8n desde el frontend** (elegido) | Un `PATCH /incidentes/:id/estado` con tabla de transiciones por rol. Al crear el ticket, el frontend llama al `POST /incidentes/:id/asistencia` existente. | Una sola regla para todo; reutiliza el asistente ya probado (P01–P08); crear sigue siendo rápido. | El frontend hace dos llamadas al registrar. |
| B. Endpoints por acción | `/enviar-soporte`, `/confirmar-solucion`, etc. | Se lee claro en Swagger. | Reglas repartidas; el Kanban igual necesita uno genérico. |
| C. El backend dispara n8n al crear | `POST /incidentes` llama a n8n. | Una llamada menos. | En Vercel el proceso puede cortarse tras responder (consulta queda `Pendiente`); en síncrono tarda 10–20 s o falla si n8n cae. |

## 5. Modelo de datos · `database/06_tickets_kanban.sql`

1. **Estados nuevos** (solo se agregan):
   `estado ENUM('Abierto','En revisión','En proceso','En espera','Resuelto','Cerrado') NOT NULL DEFAULT 'Abierto'`.
2. **CHECK `chk_incidentes_resolucion`** se recrea: `Resuelto/Cerrado` ⇒ `fecha_resolucion` no nula y `>= fecha_creacion`; `Abierto/En revisión/En proceso/En espera` ⇒ `fecha_resolucion IS NULL`.
3. **`usuarios.activo TINYINT(1) NOT NULL DEFAULT 1`** con `CHECK (activo IN (0,1))`.
4. **Tabla `incidente_eventos`** (historial del ticket):

| Columna | Tipo | Nota |
|---|---|---|
| `id` | INT UNSIGNED PK | |
| `incidente_id` | INT UNSIGNED FK → incidentes | `ON DELETE CASCADE` |
| `usuario_id` | INT UNSIGNED FK → usuarios NULL | quién lo hizo; `NULL` en modo abierto |
| `tipo` | ENUM('CREADO','EDITADO','ESTADO','COMENTARIO') | |
| `estado_anterior` | VARCHAR(20) NULL | solo en `ESTADO` |
| `estado_nuevo` | VARCHAR(20) NULL | solo en `ESTADO` |
| `comentario` | VARCHAR(1000) NULL | obligatorio en `COMENTARIO`, opcional en `ESTADO` |
| `fecha` | DATETIME DEFAULT CURRENT_TIMESTAMP | |

   Índice `idx_eventos_incidente (incidente_id, fecha)`.

Los incidentes existentes no reciben eventos retroactivos: su historial empieza con el primer cambio.

## 6. Ciclo de vida y reglas de transición

```
Usuario registra → Abierto  (el frontend pide la respuesta a n8n)
   ├─ "Me sirvió"          → Resuelto
   └─ "Enviar a soporte"   → En revisión   (entra al Kanban del admin)
Kanban admin: En revisión → En proceso ⇄ En espera → Resuelto → Cerrado
```

| Rol | Desde | Hacia | Acción en la UI |
|---|---|---|---|
| USUARIO (dueño) | Abierto | En revisión | Enviar a soporte |
| USUARIO (dueño) | Abierto | Resuelto | Me sirvió la respuesta |
| USUARIO (dueño) | Resuelto | Cerrado | Confirmar solución |
| USUARIO (dueño) | Resuelto | En revisión | No se resolvió *(decisión de la autora del diseño)* |
| ADMIN | cualquiera | cualquiera excepto `Abierto` | Mover tarjeta en el Kanban |

- Mismo estado de origen y destino → `409 CONFLICT`.
- Transición no permitida → `422 INVALID_TRANSITION` con la lista de destinos permitidos en `details`.
- Ticket ajeno para USUARIO → `403 FORBIDDEN`.
- `fecha_resolucion`: se fija con `NOW()` al entrar a `Resuelto`/`Cerrado` (se conserva de `Resuelto` a `Cerrado`) y vuelve a `NULL` al salir a un estado no resuelto (la lógica actual de `actualizarEstado`).
- Cambio de estado y evento `ESTADO` se guardan en **una transacción**.

## 7. Endpoints

Todos bajo `/api`, con `requireAuth`. "Dueño" = `usuario_id` del ticket igual al usuario de la sesión.

### Tickets

| Método y ruta | Quién | Qué hace |
|---|---|---|
| `POST /incidentes` | todos | Sin cambios de contrato; además registra evento `CREADO`. |
| `PUT /incidentes/:id` | dueño (solo si `Abierto`) · admin (cualquier estado) | Edita `titulo`, `descripcion`, `categoria_id`, `prioridad` (todos opcionales, al menos uno). Evento `EDITADO`. |
| `DELETE /incidentes/:id` | dueño (solo si `Abierto`) · admin | Borra el ticket (las consultas IA y eventos se borran en cascada). `200 {ok, data:{eliminado:true}}`. |
| `PATCH /incidentes/:id/estado` | dueño · admin | **Antes solo admin.** Body `{estado, comentario?}`. Aplica §6. Evento `ESTADO`. |
| `GET /incidentes/:id/eventos` | dueño · admin | Historial ordenado por fecha ascendente, con nombre y rol de quien lo hizo. |
| `POST /incidentes/:id/comentarios` | dueño · admin | Body `{comentario}` (1–1000). Evento `COMENTARIO`. |
| `GET /incidentes/tablero` | todos (USUARIO: solo los suyos) | Kanban: `{columnas: [{estado, total, items[]}]}` con `En revisión`, `En proceso`, `En espera`, `Resuelto`, `Cerrado`. `Cerrado` trae los 20 más recientes. Filtros opcionales `categoria_id`, `prioridad`. |
| `GET /incidentes/radar` | todos (USUARIO: solo los suyos) | Tickets activos (no `Resuelto`/`Cerrado`) con `id, titulo, categoria, prioridad, estado, fecha_creacion, horas_abierto, usuario` + `resumen` por prioridad y por categoría. Filtro opcional `categoria_id`. |

`/incidentes/tablero` y `/incidentes/radar` se registran **antes** de `/incidentes/:id` para que no los capture el parámetro.

El asistente (`POST /incidentes/:id/asistencia`), el historial de consultas y la calificación **no cambian**.

### Usuarios (admin)

| Método y ruta | Qué hace |
|---|---|
| `GET /admin/usuarios` | Lista con `id, nombre, correo, area, rol, activo, total_incidentes`. Filtros `q`, `rol`, `activo`. |
| `POST /admin/usuarios` | Crea `{nombre, correo, area, password, rol}`; correo único (`409`). |
| `PATCH /admin/usuarios/:id` | Edita `nombre`, `area`, `rol`, `activo`, `password` (opcionales). |

- Un admin **no puede** desactivarse ni quitarse el rol a sí mismo (`422`), para no quedar sin acceso.
- `POST /auth/login` rechaza usuarios con `activo = 0` → `403 ACCOUNT_DISABLED`. El token ya emitido sigue válido hasta que expire (`JWT_EXPIRES_IN`, 8 h); no se consulta la base en cada petición.
- `GET /usuarios` (catálogo actual) no cambia.

## 8. Ajustes en lo existente

- `utils/filtros.js`: `ESTADOS_INCIDENTE_VALIDOS` incluye los estados nuevos (afecta validadores del listado y de `PATCH estado`).
- `analitica.model.js`: `pendientes` pasa de `IN ('Abierto','En proceso')` a `NOT IN ('Resuelto','Cerrado')` para contar los estados nuevos. Los demás indicadores ya usan `Resuelto/Cerrado` y no cambian.
- `openapi.yaml`, `docs/CONTRATOS_API.md`, `docs/MODELO_DATOS.md`: estados, tabla nueva y endpoints.
- Bruno: carpetas `06_Tickets_y_Kanban` y `07_Admin_Usuarios`.
- Semilla, generador y SQL de `database/analitica/` de Majo: **sin cambios**.

## 9. Pruebas (`node:test`, modelos falsos)

- Transiciones permitidas y rechazadas por rol (incluye `409` y `422`).
- Dueño vs. ajeno en `PUT`, `DELETE`, `estado`, `eventos`, `comentarios`.
- `PUT`/`DELETE` del usuario bloqueados fuera de `Abierto`.
- Admin no puede desactivarse ni degradarse; login rechaza cuentas inactivas.
- `tablero` y `radar` agrupan y filtran por dueño.
- Las 51 pruebas actuales siguen pasando.

## 10. Entrega

1. PR `feature/backend-tickets-kanban → dev`, commits pequeños con la autoría de Evelyn.
2. Aplicar `06_tickets_kanban.sql` en Aiven (con confirmación de Evelyn) y probar en local contra Aiven.
3. `dev → main` y publicar el backend en Vercel; repetir humo de auth y de tickets en producción.

## 11. Decisiones dejadas a quien implemente

- Nombres internos de clases y archivos nuevos (siguiendo el patrón POO existente).
- Forma exacta de `resumen` del radar, siempre que traiga conteos por prioridad y por categoría.
