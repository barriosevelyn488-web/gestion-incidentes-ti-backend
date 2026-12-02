# AI_USAGE.md · Uso de Inteligencia Artificial

> Documento obligatorio. Se actualiza en cada etapa donde se empleen asistentes de IA.
> Directriz: enfoque de **tutoría técnica, estructuración por capas y revisión**, documentando decisiones técnicas y manteniendo trazabilidad por ramas y Pull Requests.

## 1. Herramientas utilizadas

| Herramienta | Uso en el equipo |
|---|---|
| Asistente de IA en el IDE (Antigravity) | Planificación técnica, contratos OpenAPI/webhooks, estructuración por capas y revisión de validaciones |
| Google Gemini API | **Componente funcional del producto** (`gemini-embedding-2` a 768 dimensiones y modelo generativo RAG en n8n) |

## 2. Componentes asistidos y nivel de participación

| Componente | Participación de la IA | Qué revisó y validó el equipo |
|---|---|---|
| Planificación, contratos y arquitectura | Propuesta de estructura en 2 repositorios, contratos JSON y especificación OpenAPI 3.0.3 | Revisión de contratos entre Allison, Evelyn y Majo; validación contra rúbrica |
| Esquema relacional MySQL 8 (`01_schema.sql`) | Apoyo en redacción de restricciones `CHECK`, claves foráneas e índices compuestos | Evelyn validó correspondencia exacta con las 8 entidades, reglas de negocio y semillas |
| Backend Express ESM (`RF01`, `RF04/RF05`, `RF06`, `RF08`) | Apoyo en estructura por capas (`routes`, `validators`, `controllers`, `services`, `models`, `clients`) y pruebas `node:test` | Evelyn verificó contratos HTTP, transacciones ACID, bloqueo de vacíos (Prueba 7), doble validación de fuentes activas y consultas SQL |
| Infraestructura y colecciones (`Docker`, `Bruno`, `Postman`) | Apoyo en configuración de `docker-compose.yml`, entrada para Vercel y plantillas de colecciones | Evelyn validó `docker compose config`, variables SSL para Aiven y entornos Local/Producción |

## 3. Decisiones técnicas tomadas con apoyo de IA

| Decisión | Alternativas evaluadas | Justificación | Responsable |
|---|---|---|---|
| 2 repositorios (`frontend` y `backend`) | Monorepo · 3 repos | Separación limpia de interfaz (Allison) frente a servidor + datos + n8n (Evelyn y Majo) | Equipo |
| MySQL 8 + `mysql2/promise` (SQL puro) | PostgreSQL + `pg` / ORM | Permitido en el documento oficial; consultas analíticas 100 % auditables en MySQL Workbench y soporte en Aiven | Evelyn |
| `gemini-embedding-2` a 768 dimensiones, distancia Coseno | 1536 / 3072 dimensiones | Tamaño recomendado por la documentación de Gemini con menor huella de memoria en n8n y Qdrant | Majo |
| Doble validación de fuentes (Qdrant + MySQL) | Confiar solo en el filtro de Qdrant | Garantiza la regla de negocio de que toda fuente citada exista en la base relacional, esté `Activo` y `verificado = 1` | Evelyn + Majo |
| Montaje modular progresivo en `routes/index.js` | Importación rígida bloqueante | Permite integrar en paralelo los módulos de Evelyn y Majo sin conflictos de merge ni errores de arranque | Evelyn |

## 4. Bitácora

| Fecha | Integrante | Herramienta | Componente | Qué se trabajó | Qué se validó / decidió | PR / Rama |
|---|---|---|---|---|---|---|
| 28/11/2026 | Evelyn | Antigravity | Planificación y contratos | Estructura en 2 repos, contratos REST/n8n, OpenAPI y guía de despliegue | Se adoptó arquitectura por capas, Swagger en `/api/docs` y despliegue Vercel + Aiven + n8n/ngrok | PR #1 – #5 |
| 29/11/2026 | Evelyn | Antigravity | Esquema BD e Infraestructura (`T06`, `T11`, `T25`, `T35`) | `01_schema.sql` (8 tablas + índices) y `docker-compose.yml` de 5 servicios | Se verificaron restricciones `CHECK` de coherencia de fechas, puntuaciones 1–5 y sintaxis de Docker Compose | PR #8, PR #9 |
| 29/11/2026 | Evelyn | Antigravity | Backend Core, Orquestador RAG y Analítica (`T09`, `T14`, `T15`, `T18`, `T22`, `T28`, `T29`, `T30`) | Servidor Express ESM, RF01, cliente n8n con `AbortController`, pasarela RAG transaccional, RF08 e indicadores 1, 2, 4 y 7 | Se validó con 10 pruebas automatizadas (`npm test`), bloqueo de vacíos antes de n8n y colecciones Bruno/Postman | PR #10 – #14 |
| 28/11/2026 | Majo | Claude Code | Datos semilla (`T07`, `T08`) | La IA escribió `02`, `03`, el generador, `04`, `conteos.sql` y las secciones 6 y 7 de `DATOS_SEMILLA.md` a petición de Majo | La IA probó la carga con el `01_schema.sql` real en un MySQL 8.0 temporal (10, 5, 25 y 150 registros, 0 incoherentes). Revisión de Majo pendiente | PR #6 |
| 29/11/2026 | Majo | Claude Code | SQL de indicadores 3, 5 y 6 (`T23`) | La IA escribió `ind3`, `ind5`, `ind6`, la sección 6 de `ANALITICA.md` y los resultados de `docs/pruebas/` a petición de Majo | La IA ejecutó las consultas con el esquema real y las cruzó con un cálculo aparte en Python, con y sin filtros. Revisión de Majo pendiente | PR #15 |
| 29/11/2026 | Majo | Claude Code | CRUD de artículos RF02 (`T16`) | La IA escribió las capas de `articulos`, `tests/articulos.test.js` y las notas de contrato y Swagger a petición de Majo | La IA probó el CRUD contra el esquema real y comprobó que las pruebas fallan al romper el validador. Revisión de Majo pendiente | PR #16 |
| 29/11/2026 | Majo | Claude Code | Sincronización de artículos con n8n (`T19`) | La IA escribió `indexacion.service.js`, `PATCH /articulos/:id/estado`, `tests/indexacion.test.js` y las notas de contrato a petición de Majo | La IA probó con MySQL real y un n8n simulado; falta probar contra el Flujo 1 y Qdrant. Revisión de Majo pendiente | PR #17 |
| 29/11/2026 | Majo | Claude Code | Qdrant y n8n (`T12`) | La IA levantó los contenedores, creó la colección e índice, ejecutó la prueba de embedding y escribió la guía y las evidencias | Majo creó la cuenta de n8n y las credenciales. Verificado: colección 768 Cosine y vector de 768 | `feature/n8n-flujo1-indexacion` |
| 29/11/2026 | Majo | Claude Code | Flujo 1 de indexación (`T17`) | La IA generó, importó y activó `01_indexacion_kb.json` y anotó el contrato, a petición de Majo | La IA probó con Gemini y Qdrant reales: reindexar dos veces deja 22 puntos, desactivar elimina el punto y las ramas de error responden. Revisión de Majo pendiente | PR #19 |
| 29/11/2026 | Majo | Claude Code | Flujo 2 del asistente RAG (`T24`, `T27`) | La IA generó, importó y activó `02_asistente_rag.json`, incluido el prompt y la validación de la respuesta, a petición de Majo | La IA probó P1 a P3, las ramas de error y el recorrido por Express; encontró y corrigió un fallo con respuestas `null`. Revisión de Majo pendiente | PR #20 |
| 29/11/2026 | Majo | Claude Code | Calibración del umbral (`T36`) | La IA redactó las 12 consultas, midió los puntajes, propuso 0.67 y escribió `EVALUACION_RAG.md`, a petición de Majo | Medido con Gemini y Qdrant reales; P1 a P3 repetidas. Revisión de Majo pendiente | PR #21 |
| 29/11/2026 | Majo | Claude Code | Endpoints de analítica 3, 5 y 6 (`T31`) | La IA escribió la fila de `tendencias` y `tests/tendencias.test.js` a petición de Majo | La IA comparó el JSON con los `.sql` en cinco juegos de filtros. Revisión de Majo pendiente | PR #22 |
| 29/11/2026 | Majo | Claude Code | Exportación de flujos (`T47`) | La IA verificó los JSON, los importó en un n8n temporal y escribió la guía, a petición de Majo | Comprobado por línea de comandos con credenciales falsas; falta la importación desde la interfaz | PR #23 |
| 30/11/2026 | Majo | Claude Code | Paso a POO y SOLID de artículos, indexación, tendencias y generador | La IA refactorizó el código a clases y escribió `docs/POO_SOLID_ARTICULOS_Y_ANALITICA.md` a petición de Majo | La IA comprobó que 41 respuestas y la semilla no cambian. Revisión de Majo pendiente | PR #31 |
| 30/11/2026 | Majo | Claude Code | n8n público con ngrok (`T53`) | La IA adaptó el repo base, copió las credenciales entre contenedores, importó los flujos, abrió el túnel y documentó, a petición de Majo | Majo creó la cuenta de ngrok y la de n8n y puso el token. Verificado desde la dirección pública | `docs/deploy-n8n` |
| 30/11/2026 | Majo | Claude Code | Informe de analítica, indicadores 3, 5 y 6 (`T41`) | La IA midió las cifras y redactó el borrador de interpretaciones y conclusiones a petición de Majo | Cifras comprobadas con SQL. Pendiente: que Majo revise, ajuste y haga suyas las conclusiones, y las capturas del dashboard | PR #32 |
| 30/11/2026 | Majo | Claude Code | Pruebas funcionales P01, P03, P06 y P08 (`T38`) | La IA las ejecutó por API y guardó las salidas, a petición de Majo | Ninguna queda Aprobada: faltan la interfaz, las capturas, repetir las que usan Gemini y la comprobación de Majo | PR #33 |
| 30/11/2026 | Majo | Claude Code | Límite de Gemini y pruebas P01, P02 y P06 (`T38`) | La IA diagnosticó el 429, cambió el modelo de chat y repitió las pruebas por API, a petición de Majo | Faltan las capturas de interfaz y la comprobación de Majo | PR #33 |
| 30/11/2026 | Majo | Claude Code | Redacción del RAG con OpenAI (`T27`) | La IA cambió el nodo de generación, añadió salida estructurada y repitió P01, P02, P03 y P06, a petición de Majo | Majo decidió el cambio y creó la credencial. Revisión de Majo pendiente | PR #33 |
| 30/11/2026 | Majo | Claude Code | Repetición de P01, P02, P03, P06 y P08 y permisos por rol (`T38`) | La IA detectó que las ejecuciones anteriores habían usado un backend antiguo que quedó abierto, las repitió con el código actual y probó los permisos de artículos y analítica | Faltan capturas y la comprobación de Majo | PR #33 |
| 30/11/2026 | Majo | Claude Code | Capturas de evidencia (`T38`, `T41`) | La IA levantó el entorno local, ejecutó P01, P02, P03, P06 y P08 desde la interfaz, tomó las capturas de esas pruebas y de los indicadores 5 y 6, y exportó las filas de la base, a petición de Majo | Majo tomó las capturas de la tendencia semanal y del artículo antes de desactivarlo. Faltan las de n8n de P02 y P03 y la revisión de Majo | `docs/capturas` |
| 30/11/2026 | Majo | Claude Code | Correcciones de la revisión de artículos, tendencias, flujos y documentos (`T16`, `T27`, `T31`) | Un agente revisor de la IA señaló los fallos y la IA los corrigió a petición de Majo: arreglos en los validadores, pruebas de las reglas de artículos, tiempos de los flujos, umbral por defecto y contratos | 49 pruebas pasan y el `04` regenerado no cambia. Revisión de Majo pendiente | `fix/revision-majo` |
| 01/12/2026 | Majo | Claude Code | Importación de los flujos ajustados y capturas de n8n (`T38`, `T47`) | La IA importó y publicó los dos flujos, reindexó, repitió P01, P02 y P03 por ngrok y tomó las capturas de n8n de P02 y P03, a petición de Majo | Majo inició la sesión de n8n. Reindexado con 22 indexados y sin errores. Revisión de Majo pendiente | `docs/capturas-n8n` |
| 01/12/2026 | Majo | Claude Code | Tendencia sin huecos (`T31`) | Un agente de QA de la IA señaló que la tendencia con filtros saltaba semanas y la IA lo corrigió a petición de Majo | 51 pruebas pasan y la API coincide con SQL directo con y sin filtros. Revisión de Majo pendiente | `fix/tendencia-semanas` |
| 02/12/2026 | Majo | Claude Code | Correcciones de la revisión QA y de seguridad | Dos agentes de la IA (QA y seguridad) señalaron fallos y la IA corrigió, a petición de Majo: el usuario ya no crea tickets resueltos, un ticket no queda sin historial, parámetros repetidos, cuerpos grandes (413), directorio de usuarios solo para soporte y registro abierto desactivado | 111 pruebas pasan y 29 comprobaciones con roles reales en una copia local. Revisión de Majo pendiente | `fix/qa-seguridad` |
| 02/12/2026 | Majo | Claude Code | Asistente del avatar: catálogo de incidentes, pregunta general y reglas del flujo | La IA redactó 80 guías de incidentes de TI y del proceso de soporte (documento y migración 07), la pregunta libre sin incidente, el filtro amable, el prompt del flujo 2 (alcance, tono y seguridad) y el reindexado por lotes, a petición de Majo | Probado con n8n y Qdrant locales: 102 artículos indexados sin errores, respuestas desde el catálogo y rechazo cortés de temas ajenos y dañinos. 125 pruebas pasan. Revisión de Majo pendiente | `feat/asistente-general` |
| 02/12/2026 | Majo | Claude Code | Documentación del despliegue en servidor propio | La IA reescribió `docs/DESPLIEGUE.md`, actualizó README, ADR-10 y notas que aún hablaban de Vercel, Aiven y ngrok, añadió la carpeta `despliegue/` y el CHANGELOG | Los archivos de `despliegue/` son los que corren en producción; solo llevan marcadores `GENERAR`, sin secretos. Revisión de Majo pendiente | docs/actualizar-produccion |

## 5. Lo que NO se delega de forma ciega

- Ejecución y captura real de las 10 pruebas funcionales contra la base de datos e instancia de n8n.
- Calibración empírica del umbral de similitud (`RAG_SCORE_THRESHOLD`) sobre las 12 consultas reales.
- Interpretación de hallazgos y conclusiones respaldadas del Informe de Análisis de Datos.
- Defensa técnica y modificaciones en vivo durante la sustentación.
