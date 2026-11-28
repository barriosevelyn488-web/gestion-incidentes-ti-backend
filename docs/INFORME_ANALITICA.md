# Informe de análisis de datos

> Responsables: Evelyn (Ind 1, 2, 4, 7) · Majo (Ind 3, 5, 6 y conclusiones). Se exporta a `docs/INFORME_ANALITICA.pdf` (T41/T42).
> **Regla:** toda cifra de este informe debe salir de una consulta SQL incluida aquí. Nada se estima ni lo calcula la IA.

## 1. Datos analizados
- Periodo: ____ a ____ · Incidentes: ____ · Categorías: 5 · Prioridades: 4 · Estados: 4
- Origen: semilla documentada en [DATOS_SEMILLA.md](DATOS_SEMILLA.md) + incidentes registrados en pruebas.

## 2. Indicadores
_Repetir este bloque para los 7 indicadores._

### Indicador N · Nombre
**Pregunta de negocio:** …
**Consulta SQL:**
```sql
-- pegar database/analitica/indN_*.sql
```
**Resultado:**

| … | … |
|---|---|

**Gráfico:** `![Ind N](pruebas/indN.png)`
**Interpretación:** qué significa para el departamento de soporte (2–4 líneas).

## 3. Conclusiones (mínimo 3, cada una con su evidencia)

| # | Conclusión | Evidencia (indicador y cifra) | Recomendación |
|---|---|---|---|
| 1 | | Ind _ : ____ | |
| 2 | | Ind _ : ____ | |
| 3 | | Ind _ : ____ | |

## 4. Relación con el asistente RAG
- Categorías con más incidentes vs cantidad de artículos en la KB (¿dónde faltan artículos?).
- Calificación promedio de respuestas IA (`AVG(puntuacion)` en `calificaciones`) y % de consultas `Sin resultados`.

## 5. Limitaciones
- Datos sintéticos (reglas documentadas); periodo de ≈ 13 semanas.
