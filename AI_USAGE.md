# AI_USAGE.md · Uso de Inteligencia Artificial

> Documento requerido por el curso. Resume qué herramientas de IA se usaron, en qué participaron y qué revisó y validó cada integrante. El detalle de cada cambio está en los Pull Requests.

## 1. Herramientas

| Herramienta | Tipo | Uso |
|---|---|---|
| Google Gemini y OpenAI (dentro de n8n) | Componente del producto | Embeddings de 768 dimensiones y generación de la respuesta RAG |
| Antigravity (asistente en el IDE) | Asistente de desarrollo | Planificación, contratos y estructura inicial del backend |
| Claude Code | Asistente de desarrollo | Refactorización, correcciones y ampliación de funcionalidades sobre el código existente, más pruebas y documentación |

## 2. Participación por integrante

| Integrante | En qué apoyó la IA | Qué hizo y validó la integrante |
|---|---|---|
| Evelyn | Estructura en 2 repositorios, contratos OpenAPI y esquema SQL inicial (Antigravity). Correcciones del login por rol y ampliación de tickets: estados, envío a soporte, kanban, radar, historial y gestión de usuarios, con sus pruebas (Claude Code) | Definió la arquitectura, las reglas de negocio y los permisos por rol; revisó cada PR; validó con `npm test`, en la base real y en el navegador |
| Majo | Datos semilla, SQL de los indicadores 3, 5 y 6, CRUD de artículos, flujos de n8n, calibración del umbral, paso a POO, pruebas funcionales, correcciones de revisión y documentación del despliegue (Claude Code) | Creó cuentas y credenciales (n8n, ngrok, modelos), decidió los cambios de modelo y el umbral 0.67, revisó cifras y conclusiones del informe |
| Allison | Ver `AI_USAGE.md` del frontend | — |

## 3. Decisiones técnicas tomadas con apoyo de IA

| Decisión | Alternativa descartada | Por qué | Responsable |
|---|---|---|---|
| 2 repositorios (frontend y backend) | Monorepo | Separa la interfaz del servidor, datos y n8n | Equipo |
| MySQL 8 con SQL puro (`mysql2/promise`) | ORM | Consultas analíticas auditables en Workbench | Evelyn |
| Embeddings de 768 dimensiones, distancia coseno | 1536 / 3072 | Menor memoria en n8n y Qdrant | Majo |
| Doble validación de fuentes (Qdrant + MySQL) | Solo el filtro de Qdrant | Toda fuente citada existe, está activa y verificada | Evelyn y Majo |
| Máquina de estados central para los tickets | Un endpoint por acción | Una sola regla para usuario y admin | Evelyn |

## 4. Lo que no se delegó

- Decisiones de diseño, reglas de negocio y revisión final de cada Pull Request.
- Ejecución y evidencia de las 10 pruebas funcionales.
- Calibración del umbral sobre consultas reales.
- Interpretación y conclusiones del informe de análisis de datos.
- Defensa técnica y modificaciones en vivo durante la sustentación.
