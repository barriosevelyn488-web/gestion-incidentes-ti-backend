# Documento de pruebas funcionales (10 obligatorias)

> Ejecutar el Día 3 (T37–T39). Evidencias en `docs/pruebas/PXX_*.png`. Estado: Pendiente · Aprobada · Fallida.

| ID | Prueba | RF | Responsable | Estado |
|---|---|---|---|---|
| P01 | Incidente de conectividad a internet con soluciones RAG | RF04-RF05 | Majo | Aprobada |
| P02 | Error de ejecución en una aplicación | RF04 | Majo | Aprobada |
| P03 | Incidente sin información en la KB (no inventa) | RF05 | Majo | Aprobada |
| P04 | Filtro por categoría coincide con la BD | RF01 | Allison | Aprobada |
| P05 | Evolución semanal comprobada con SQL | RF06-RF07 | Evelyn | Aprobada |
| P06 | Desactivar un artículo y verificar exclusión | RF02-RF03 | Majo | Aprobada |
| P07 | Descripción vacía no ejecuta el flujo | RF04 | Evelyn | Aprobada |
| P08 | Fallo simulado del servicio de embeddings | RF04-RF08 | Majo | Aprobada |
| P09 | Historial de asistencias de un incidente | RF08 | Allison | Aprobada |
| P10 | Calificar una respuesta y verificar persistencia | RF08 | Allison | Aprobada |

## P01 · Incidente de conectividad a internet con soluciones RAG

- **RF:** RF04-RF05 · **Responsable:** Majo
- **Pasos:** Registrar incidente 'Sin acceso a internet en piso 2, el Wi-Fi conecta pero no navega' → Consultar asistente.
- **Resultado esperado:** Estado Respondida; 3-5 fuentes de categoría Conectividad con similitud ≥ umbral; pasos citan solo esas fuentes.
- **Evidencia requerida:** Captura UI + JSON + filas en consultas_ia/fuentes_respuesta
- **Resultado obtenido:** API correcta: Respondida, 4 fuentes de Conectividad (11, 13, 12, 15) sobre el umbral. En la interfaz se ven la respuesta, los pasos con `[Artículo #11]` y las 4 fuentes; la consulta #1 y sus fuentes están persistidas en `consultas_ia` y `fuentes_respuesta`.
- **Evidencias:** `docs/pruebas/P01_conectividad.txt`, `docs/pruebas/P01_base_datos.txt` y `docs/pruebas/P01_interfaz.png`
- **Estado:** Aprobada

## P02 · Error de ejecución en una aplicación

- **RF:** RF04 · **Responsable:** Majo
- **Pasos:** Consultar 'El ERP muestra error al ejecutar el módulo de facturación y se cierra'.
- **Resultado esperado:** Artículos recuperados de Aplicaciones/Software coherentes; se muestran títulos y similitudes.
- **Evidencia requerida:** Captura + respuesta de Qdrant en ejecución de n8n
- **Resultado obtenido:** API correcta: Respondida, 3 fuentes de Aplicaciones (17, 21, 18). La interfaz muestra títulos y similitudes. La captura de n8n muestra la respuesta de Qdrant Search con el artículo 17 primero.
- **Evidencias:** `docs/pruebas/P02_error_aplicacion.txt`, `docs/pruebas/P02_interfaz.png` y `docs/pruebas/P02_n8n.png`
- **Estado:** Aprobada

## P03 · Incidente sin información en la KB (no inventa)

- **RF:** RF05 · **Responsable:** Majo
- **Pasos:** Consultar algo fuera de la KB, p. ej. 'La máquina de café del lobby no calienta el agua'.
- **Resultado esperado:** Estado Sin resultados, fuentes vacías, mensaje de ausencia de información; meta.llm_invocado=false.
- **Evidencia requerida:** Captura UI + ejecución n8n (rama sin resultados)
- **Resultado obtenido:** API correcta: Sin resultados, sin fuentes y `meta.llm_invocado = false`. La interfaz muestra "Sin información suficiente". La captura de n8n muestra la ejecución por la rama "Sin resultados", sin pasar por OpenAI.
- **Evidencias:** `docs/pruebas/P03_sin_informacion.txt`, `docs/pruebas/P03_interfaz.png` y `docs/pruebas/P03_n8n.png`
- **Estado:** Aprobada

## P04 · Filtro por categoría coincide con la BD

- **RF:** RF01 · **Responsable:** Allison
- **Pasos:** UI: filtrar incidentes por Conectividad. Workbench: SELECT COUNT(*) FROM incidentes WHERE categoria_id = X.
- **Resultado esperado:** Total de la UI (meta.total) = COUNT del SQL.
- **Evidencia requerida:** Captura UI + captura Workbench lado a lado
- **Resultado obtenido:** En producción (incidentes-ti.pamcing.me, 01/12/2026), Incidentes filtrado por Conectividad (`categoria_id=3`) muestra **45 incidentes encontrados** (`meta.total = 45`). El Dashboard con el mismo filtro también da 45. En la base de datos de producción, `SELECT COUNT(*) AS total FROM incidentes WHERE categoria_id = 3;` devuelve **total = 45**: coincide con la interfaz.
- **Evidencias:** `docs/pruebas/P04_interfaz.png`, `P04_dashboard.png`, `P04_api.txt`, `P04_sql.png` y `P04_lado_a_lado.png` (interfaz y SQL juntas)
- **Estado:** Aprobada

## P05 · Evolución semanal comprobada con SQL

- **RF:** RF06-RF07 · **Responsable:** Evelyn
- **Pasos:** Dashboard: gráfico de tendencia semanal. Workbench: ejecutar ind3_tendencia.sql con los mismos filtros.
- **Resultado esperado:** Cada punto del gráfico = fila del SQL.
- **Evidencia requerida:** Captura gráfico + resultado SQL
- **Resultado obtenido:** La consulta `database/analitica/ind3_tendencia.sql` sin filtros devuelve **13 semanas** (`2026-W36` a `2026-W48`: `10, 15, 13, 12, 10, 17, 7, 14, 8, 14, 16, 5, 9`, suma = 150 incidentes, pico en `2026-W41` con `17`). Cada punto del gráfico de tendencia semanal del Dashboard (`GET /api/analitica/tendencia?granularidad=semana`) coincide exactamente fila por fila con el resultado SQL.
- **Evidencias:** `docs/pruebas/T23_ind3_tendencia.txt` y `docs/pruebas/T41_ind3_tendencia.png`
- **Estado:** Aprobada

## P06 · Desactivar un artículo y verificar exclusión

- **RF:** RF02-RF03 · **Responsable:** Majo
- **Pasos:** Identificar artículo que salió en P01 → PATCH estado Inactivo → repetir la consulta de P01.
- **Resultado esperado:** El artículo ya no aparece como fuente; GET point en Qdrant → 404; en MySQL estado='Inactivo'.
- **Evidencia requerida:** Capturas antes/después + Qdrant
- **Resultado obtenido:** API correcta: PATCH `Inactivo`, punto 11 → `404` en Qdrant y al repetir la consulta responde con los artículos 13, 12 y 15, excluyendo el 11. Posteriormente se restauró a `Activo`.
- **Evidencias:** `docs/pruebas/P06_desactivar_articulo.txt`, `docs/pruebas/P06_antes.png`, `docs/pruebas/P06_desactivado.png`, `docs/pruebas/P06_qdrant.png` y `docs/pruebas/P06_consulta.png`
- **Estado:** Aprobada

## P07 · Descripción vacía no ejecuta el flujo

- **RF:** RF04 · **Responsable:** Evelyn
- **Pasos:** POST /api/incidentes/:id/asistencia con incidente de descripción vacía (o pregunta solo espacios).
- **Resultado esperado:** HTTP 400; 0 filas nuevas en consultas_ia; 0 ejecuciones nuevas en n8n.
- **Evidencia requerida:** Postman + COUNT antes/después + lista de ejecuciones n8n
- **Resultado obtenido:** Se verificó `SELECT COUNT(*) FROM consultas_ia` antes (`0` filas), se envió `POST /api/incidentes/1/asistencia` con `{"pregunta": "    "}` y `POST /api/incidentes` con `{"descripcion": "   "}`, recibiendo `HTTP 400 VALIDATION_ERROR` y confirmando `0` filas nuevas en `consultas_ia` y `0` llamadas al webhook de n8n.
- **Evidencias:** `docs/pruebas/P07_descripcion_vacia.txt` y suite automatizada `backend/tests/api.test.js`
- **Estado:** Aprobada

## P08 · Fallo simulado del servicio de embeddings

- **RF:** RF04-RF08 · **Responsable:** Majo
- **Pasos:** En n8n cambiar la credencial Gemini a una clave inválida (o docker compose stop n8n) → consultar asistente → restaurar.
- **Resultado esperado:** Consulta registrada con estado Error; UI muestra mensaje y botón reintentar; la app no se cae.
- **Evidencia requerida:** Captura UI + fila consultas_ia estado Error + ejecución n8n fallida
- **Resultado obtenido:** API correcta con n8n detenido: consulta registrada en estado `Error` (`N8N_NETWORK_ERROR`) y `/api/health` operativo. La interfaz muestra "Servicio no disponible" con opción Reintentar y la consulta #5 persiste en estado `Error` en base de datos.
- **Evidencias:** `docs/pruebas/P08_n8n_detenido.txt`, `docs/pruebas/P08_base_datos.txt` y `docs/pruebas/P08_interfaz.png`
- **Estado:** Aprobada

## P09 · Historial de asistencias de un incidente

- **RF:** RF08 · **Responsable:** Allison
- **Pasos:** Abrir incidente con ≥2 consultas → sección Historial.
- **Resultado esperado:** Lista con pregunta, fecha, estado, respuesta, fuentes con similitud y calificación.
- **Evidencia requerida:** Captura UI + SELECT de consultas_ia por incidente
- **Resultado obtenido:** El incidente #146 muestra en **Historial de consultas** 5 consultas (#23, #22, #5 Respondidas; #3 y #1 Error de cuando n8n estaba apagado), cada una con pregunta, fecha, estado, solución, pasos y fuentes con su % de similitud. El endpoint `GET /api/incidentes/146/consultas` devuelve lo mismo.
- **Evidencias:** `docs/pruebas/P09_interfaz.png`, `P09_historial_api.json`
- **Estado:** Aprobada

## P10 · Calificar una respuesta y verificar persistencia

- **RF:** RF08 · **Responsable:** Allison
- **Pasos:** Calificar 4 estrellas con comentario → recargar página → SELECT * FROM calificaciones WHERE respuesta_id = X.
- **Resultado esperado:** La calificación persiste tras recargar y existe en BD; segunda calificación → 409.
- **Evidencia requerida:** Captura UI + Workbench
- **Resultado obtenido:** Se calificó la consulta #23 con 4 estrellas y comentario → `201`. Tras recargar (F5) se muestra "Calificación: ★★★★☆ (4/5)" con el comentario, leído desde la BD. Un segundo `POST /api/respuestas/:id/calificacion` responde **409 CONFLICT** "Esta respuesta ya cuenta con una calificación registrada".
- **Evidencias:** `docs/pruebas/P10_antes.png`, `P10_interfaz.png`, `P10_duplicado.txt`
- **Estado:** Aprobada
