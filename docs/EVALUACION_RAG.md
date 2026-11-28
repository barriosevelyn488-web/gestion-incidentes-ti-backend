# Evaluación del RAG y justificación del umbral (T36 · Majo)

> Rúbrica R3 "umbral configurable y **justificado**" y R6 "calidad y pruebas de IA". La justificación se basa en **mediciones reales** del equipo, no en un número supuesto.

## 1. Configuración evaluada

| Parámetro | Valor |
|---|---|
| Modelo de embeddings | gemini-embedding-2 · 768 dimensiones |
| Distancia | Coseno (Qdrant) |
| top_k | 5 |
| Artículos indexados | _(points_count)_ |
| Fecha | _(dd/mm/aaaa)_ |

## 2. Procedimiento

1. Con el Flujo 2, ejecutar cada consulta de `n8n/evaluacion/consultas_eval.json` con `score_threshold: 0` (sin filtro) para ver los 5 mejores scores.
2. Registrar en la tabla: score del top-1 a top-5 y si el artículo esperado aparece.
3. Elegir el umbral **más alto** que conserve el artículo esperado en todas las consultas relevantes y **deje fuera** todas las fuera de dominio.
4. Configurarlo en `RAG_SCORE_THRESHOLD` y repetir las pruebas 1, 2 y 3.

## 3. Resultados

| # | Consulta | Tipo | Artículo esperado | Top-1 (id · score) | Top-2 | Top-3 | Top-4 | Top-5 | ¿Esperado en top-5? |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Wi-Fi conectado sin navegación | Relevante | | | | | | | |
| 2 | Error al ejecutar módulo del ERP | Relevante | | | | | | | |
| 3 | | Relevante | | | | | | | |
| 4 | | Relevante | | | | | | | |
| 5 | | Relevante | | | | | | | |
| 6 | | Relevante | | | | | | | |
| 7 | | Relevante | | | | | | | |
| 8 | | Relevante | | | | | | | |
| 9 | La máquina de café no calienta | Fuera de dominio | — | | | | | | — |
| 10 | Receta de pan casero | Fuera de dominio | — | | | | | | — |
| 11 | | Fuera de dominio | — | | | | | | — |
| 12 | | Fuera de dominio | — | | | | | | — |

## 4. Decisión

- Score **mínimo** del artículo esperado en consultas relevantes: ____
- Score **máximo** top-1 en consultas fuera de dominio: ____
- Umbral elegido (entre ambos valores): **____**
- Recall@5 en relevantes: __ / 8 · Rechazo de fuera de dominio: __ / 4

**Justificación (redactar):** el umbral se ubica entre el score más alto de las consultas fuera de dominio y el score más bajo de las relevantes, de modo que…

## 5. Riesgos y mitigación
- Si se cambia el modelo o la dimensión, los scores cambian → recalibrar.
- Con pocas fuentes relevantes se devuelven las que superen el umbral (máximo 5); si ninguna lo supera → `Sin resultados`.
