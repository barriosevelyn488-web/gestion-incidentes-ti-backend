# Evaluación del RAG y justificación del umbral (T36 · Majo)

> Rúbrica R3 "umbral configurable y **justificado**" y R6 "calidad y pruebas de IA". La justificación se basa en **mediciones reales**, no en un número supuesto.

## 1. Configuración evaluada

| Parámetro | Valor |
|---|---|
| Modelo de embeddings | gemini-embedding-2 · 768 dimensiones |
| Distancia | Coseno (Qdrant) |
| top_k | 5 |
| Artículos indexados | 22 (points_count) |
| Fecha | 29/11/2026 |

## 2. Procedimiento

1. Las 12 consultas están en `n8n/evaluacion/consultas_eval.json`, redactadas con palabras distintas a los títulos de los artículos.
2. El texto se arma igual que en el Flujo 2 (`task: question answering | query: título. descripción. pregunta`), con la pregunta por defecto que envía el backend.
3. Se midieron los 5 mejores puntajes **sin umbral**, con un flujo temporal que hace el mismo embedding y la misma búsqueda (filtro `activo`) que el Flujo 2, sin llamar al modelo de chat.
4. Con el umbral elegido se repitieron las pruebas 1, 2 y 3 en el Flujo 2.

## 3. Resultados (id del artículo · similitud)

| # | Consulta | Tipo | Esperado | Top-1 | Top-2 | Top-3 | Top-4 | Top-5 | ¿Esperado en top-5? |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Sin acceso a internet en piso 2: El Wi-Fi conecta pero no navega | Relevante | 11 | 11 · 0.7685 | 13 · 0.7263 | 12 · 0.7097 | 15 · 0.6964 | 16 · 0.6626 | Sí (top-1) |
| 2 | Error en el ERP: El ERP muestra error al ejecutar el módulo de facturación y se cierra | Relevante | 17 | 17 · 0.8509 | 21 · 0.6870 | 18 · 0.6735 | 2 · 0.6592 | 20 · 0.6441 | Sí (top-1) |
| 3 | No salen las impresiones: Mandé a imprimir y los documentos se quedan en la fila, no sale nada | Relevante | 7 | 7 · 0.8296 | 23 · 0.6464 | 21 · 0.6436 | 11 · 0.6430 | 6 · 0.6420 | Sí (top-1) |
| 4 | No puedo entrar a mi usuario: Me equivoqué varias veces de clave y ahora dice que está bloqueado | Relevante | 22 | 22 · 0.7993 | 19 · 0.6882 | 24 · 0.6710 | 3 · 0.6599 | 16 · 0.6504 | Sí (top-1) |
| 5 | No me conecto desde mi casa: Trabajando remoto, la VPN marca tiempo de espera agotado | Relevante | 16 | 16 · 0.8087 | 11 · 0.6884 | 24 · 0.6793 | 12 · 0.6653 | 13 · 0.6600 | Sí (top-1) |
| 6 | La hoja de cálculo se traba: Al abrir un libro de Excel deja de responder y se cierra | Relevante | 2 | 2 · 0.8304 | 18 · 0.6677 | 17 · 0.6586 | 3 · 0.6358 | 4 · 0.6347 | Sí (top-1) |
| 7 | Los mensajes no salen: Los correos se quedan en la bandeja de salida de Outlook | Relevante | 23 | 23 · 0.7871 | 7 · 0.6612 | 22 · 0.6200 | 24 · 0.6097 | 12 · 0.6080 | Sí (top-1) |
| 8 | La computadora se calienta: Se apaga sola después de un rato y el ventilador suena mucho | Relevante | 9 | 9 · 0.8269 | 6 · 0.6955 | 4 · 0.6934 | 2 · 0.6346 | 1 · 0.6337 | Sí (top-1) |
| 9 | Máquina de café: La máquina de café del lobby no calienta el agua | Fuera de dominio | — | 13 · 0.6030 | 21 · 0.5999 | 11 · 0.5956 | 6 · 0.5947 | 22 · 0.5881 | — |
| 10 | Receta de pan casero: Quiero saber cuánta levadura lleva el pan | Fuera de dominio | — | 22 · 0.6300 | 21 · 0.6226 | 1 · 0.6104 | 19 · 0.6073 | 24 · 0.6070 | — |
| 11 | Aire acondicionado: El aire acondicionado de la sala de reuniones gotea agua | Fuera de dominio | — | 13 · 0.6456 | 24 · 0.6230 | 21 · 0.6114 | 7 · 0.6036 | 22 · 0.6028 | — |
| 12 | Días de vacaciones: Necesito saber cuántos días de vacaciones me quedan este año | Fuera de dominio | — | 21 · 0.6466 | 24 · 0.6379 | 22 · 0.6363 | 12 · 0.6151 | 17 · 0.6012 | — |

## 4. Decisión

- Puntaje **mínimo** del artículo esperado en consultas relevantes: **0.7685**
- Puntaje **máximo** top-1 en consultas fuera de dominio: **0.6466**
- Umbral elegido: **0.67**
- Recall@5 en relevantes: 8 / 8 (las 8 en el primer lugar) · Rechazo de fuera de dominio: 4 / 4

**Justificación.** Cualquier valor entre 0.6466 y 0.7685 separa las dos clases en esta muestra. Se elige 0.67, en la parte baja de ese intervalo, porque además del artículo principal las pruebas piden varias fuentes relacionadas: la prueba 1 exige de 3 a 5 de Conectividad. Con 0.67 queda 0.023 por encima del mayor puntaje ajeno y 0.098 por debajo del menor puntaje esperado.

### Pruebas repetidas con 0.67

| Prueba | Estado | Fuentes (id · similitud) | ¿Llama al modelo? |
|---|---|---|---|
| P1 | Respondida | 11 · 0.7685, 13 · 0.7263, 12 · 0.7097, 15 · 0.6964 | Sí |
| P2 | Respondida | 17 · 0.8509, 21 · 0.6870, 18 · 0.6735 | Sí |
| P3 | Sin resultados | ninguna | No |

Con 0.60 (valor inicial) la prueba 3 recuperaba 3 artículos ajenos y sí llamaba al modelo.

## 5. Límites y mitigación

- La muestra es pequeña (12 consultas) y los datos son sintéticos. P1, P2 y P3 forman parte de ella, así que no son una validación independiente.
- El margen sobre las consultas ajenas es estrecho (0.023). Si una consulta ajena lo supera, el modelo debe responder `SIN_INFORMACION` (segundo freno).
- Si cambian el modelo, la dimensión, el formato del texto o la base de artículos, hay que volver a medir.
- Si ningún artículo supera el umbral se responde `Sin resultados`; si lo superan pocos, se devuelven solo esos.
