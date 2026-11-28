# AI_USAGE.md · Uso de Inteligencia Artificial

> Documento obligatorio. Se actualiza **al cierre de cada día** y en cada PR donde la IA haya participado.
> Directriz: la IA se usa como **tutor técnico** (orientación conceptual, ejemplos parciales, revisión de código). No genera la solución integral ni ejecuta el proyecto de forma autónoma.

## 1. Herramientas utilizadas

| Herramienta | Uso permitido en el equipo |
|---|---|
| Asistente de IA en el IDE (Antigravity) | Planificación, contratos, revisión de código, explicación de conceptos |
| Google Gemini API | **Componente del producto** (embeddings y generación RAG), no herramienta de desarrollo |

## 2. Componentes asistidos y nivel de participación

| Componente | Participación de la IA | Qué hizo el equipo |
|---|---|---|
| Planificación y división de tareas | Propuesta de plan por días y contratos | Revisión, ajuste y aprobación de las 3 integrantes |
| Arquitectura y contratos REST/webhooks | Propuesta inicial documentada | Validación en PR, implementación propia |
| _(agregar filas)_ | | |

## 3. Decisiones técnicas tomadas con apoyo de IA

| Decisión | Alternativas evaluadas | Justificación | Responsable |
|---|---|---|---|
| 2 repositorios: frontend (Allison) y backend + n8n (Evelyn, Majo) | Monorepo · 3 repos | Propiedad clara por equipo, experiencia previa del equipo; n8n va con el backend porque solo Express lo consume y comparte compose y secretos | Equipo |
| MySQL 8 + `mysql2` (SQL puro) | PostgreSQL + `pg` | Permitido por el documento, dominio previo con Workbench | Evelyn |
| `gemini-embedding-2` a 768 dimensiones, distancia Coseno | 1536 / 3072 dimensiones | Recomendado por la documentación de Gemini, menor peso en n8n/Qdrant | Majo |
| Umbral de similitud configurable (`RAG_SCORE_THRESHOLD`) | Valor fijo en el código | Se calibra con la evaluación de `docs/EVALUACION_RAG.md` | Majo |

## 4. Bitácora (una fila por uso relevante)

| Fecha | Integrante | Herramienta | Componente | Qué se pidió | Qué se decidió / modificó | Commit |
|---|---|---|---|---|---|---|
| 28/11/2026 | Evelyn | Antigravity | Planificación | Plan día a día, contratos, estructura del repo | Se adoptó el plan; cada integrante implementa su parte | _(hash)_ |
| 28/11/2026 | Majo | Claude Code | Datos semilla (T07, T08) | Que la IA escribiera el código | La IA escribió `02`, `03`, el generador, `04`, `conteos.sql` y las secciones 6 y 7 de `DATOS_SEMILLA.md`, y probó la carga en un MySQL temporal. Pendiente: revisión de Majo | 52518cf, ca5ca23, fe82a75, 6b9c1fa, 9880aa8 |

## 5. Lo que NO se delegó a la IA

- Escritura del código final de cada módulo (lo escribe su responsable).
- Ejecución de las 10 pruebas y captura de evidencias.
- Interpretación y conclusiones del informe analítico.
- Sustentación.
