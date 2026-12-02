# Guion de la demo · Presentación final (T45)

> Presentación: [`Presentacion_Incidentes_TI.pdf`](Presentacion_Incidentes_TI.pdf) (12 diapositivas).
> App en línea: https://incidentes-ti.pamcing.me · Swagger: https://incidentes-ti.pamcing.me/api/docs/
> Las contraseñas de las cuentas demo se entregan al docente en privado.

## Antes de empezar (10 minutos antes)

- [ ] `https://incidentes-ti.pamcing.me/api/health` responde `db: up`.
- [ ] n8n arriba y los 2 flujos activos (la consulta de prueba responde `Respondida`).
- [ ] Abrir dos ventanas: una normal con **ADMIN** (Ana) y una de incógnito con **USUARIO** (Diana).
- [ ] Workbench abierto y conectado a la base, con las consultas de P04 y P05 listas.
- [ ] Plan B a mano: capturas de `docs/pruebas/` por si falla internet, n8n o la cuota de la IA.
- [ ] Pedir al salón que no prueben el login todos a la vez (el límite es por IP compartida).

## Reparto y tiempos (unos 20 minutos)

| Parte | Diapositivas | Quién | Tiempo |
|---|---|---|---|
| Problema y solución | 1–2 | Allison | 2 min |
| Arquitectura y modelo de datos | 3–4 | Evelyn | 3 min |
| Flujos de n8n y RAG | 5–6 | Majo | 3 min |
| POO y SOLID | 7 | Allison | 1 min |
| La aplicación y demo en vivo (las 10 pruebas) | 8 | Las tres | 8 min |
| Conclusiones de la analítica | 9 | Majo y Evelyn | 1 min |
| Pruebas, Git y lecciones | 10–12 | Allison | 2 min |

## Demo en vivo: orden de las 10 pruebas

El orden sigue el recorrido natural de la app: datos → asistente → historial → casos límite.

| # | Prueba | Quién | Dónde | Qué hacer | Qué debe verse |
|---|---|---|---|---|---|
| 0 | Portales por rol | Allison | Login | Entrar como Diana (USUARIO) y luego como Ana (ADMIN) | Diana cae en **Mis tickets**; Ana en el **Radar** con todos los tickets |
| 1 | **P04** Filtro por categoría | Allison | Incidentes + Workbench | Filtrar por **Conectividad**. En Workbench: `SELECT COUNT(*) AS total FROM incidentes WHERE categoria_id = 3;` | La interfaz dice **45 incidentes** y el SQL da **45** |
| 2 | **P05** Tendencia semanal | Evelyn | Dashboard (Análisis) + Workbench | Ver el gráfico de tendencia por semana. Ejecutar `ind3_tendencia.sql` con los mismos filtros | Cada punto del gráfico coincide con una fila del SQL |
| 3 | **P01** Conectividad con RAG | Majo | Nuevo incidente → asistente | Registrar *"Sin acceso a internet en piso 2, el Wi-Fi conecta pero no navega"* y preguntar al asistente | Estado **Respondida**, 3–5 fuentes de Conectividad sobre 0.67 y pasos con `[Artículo #id]` |
| 4 | **P02** Error en una aplicación | Majo | Asistente | Consultar *"El ERP muestra error al ejecutar el módulo de facturación y se cierra"* | Fuentes de Aplicaciones/Software con título y similitud |
| 5 | **P03** Sin información (no inventa) | Majo | Asistente | Consultar *"La máquina de café del lobby no calienta el agua"* | **Sin resultados**, sin fuentes y sin llamar al modelo |
| 6 | **P09** Historial de asistencias | Allison | Detalle del incidente de P01 | Bajar a **Historial de consultas** | Cada consulta con pregunta, fecha, estado, solución y fuentes |
| 7 | **P10** Calificar y persistir | Allison | Mismo historial | Dar 4 estrellas con comentario → recargar → intentar calificar otra vez | La calificación sigue ahí; el segundo intento responde **409** |
| 8 | **P07** Descripción vacía | Evelyn | Swagger `/api/docs` | `POST /api/incidentes/{id}/asistencia` con pregunta solo de espacios (o incidente sin descripción) | **400 VALIDATION_ERROR** y el flujo de n8n no se ejecuta |
| 9 | **P06** Desactivar un artículo | Majo | Conocimiento | Desactivar un artículo que salió en P01 → **Reindexar** → repetir la consulta de P01 | Ese artículo ya no aparece en las fuentes. **Volver a activarlo y reindexar al final** |
| 10 | **P08** Fallo de los embeddings | Majo | Evidencia (plan B) | Mostrar la captura de `docs/pruebas/P08_*` (no romper n8n en vivo) | La consulta queda en **Error** y el resto de la app sigue funcionando |

Para cerrar la demo (si sobra tiempo): Diana envía un ticket a soporte → Ana lo mueve en el **Tablero** a *En revisión* → Diana ve el cambio en *Mis tickets*.

## Si algo falla

| Falla | Qué hacer |
|---|---|
| No carga la app | Mostrar las capturas de `docs/pruebas/` y la diapositiva 8 |
| El asistente responde **Error** | Explicar que es la prueba P08 en vivo: la consulta queda guardada como Error y la app sigue |
| "Demasiadas solicitudes" (429) | Esperar o seguir con las capturas; es el límite por IP |
| Se acabó la cuota de la IA | Mostrar las consultas ya guardadas en el historial del incidente 146 |
