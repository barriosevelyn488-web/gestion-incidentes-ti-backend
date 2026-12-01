# Módulo de análisis de datos (RF06 / RF07)

> Módulo central del proyecto. Todas las cifras salen de **SQL real** sobre MySQL; el dashboard solo dibuja lo que devuelve la API. La IA nunca calcula indicadores.

## 1. Indicadores obligatorios (sección 6 del documento)

| # | Indicador | Análisis esperado | Definición / fórmula | Responsable | Archivo SQL | Endpoint | Gráfico (Allison) |
|---|---|---|---|---|---|---|---|
| 1 | Total de incidentes | Distribución por periodo | `COUNT(*)` agrupado por mes `DATE_FORMAT(fecha_creacion,'%Y-%m')` + % del total | Evelyn | `ind1_total_periodo.sql` | `/analitica/por-periodo` | KPI + barras |
| 2 | Incidentes por categoría | Frecuencia y porcentajes | `COUNT(*)` por categoría; `% = n / total × 100` | Evelyn | `ind2_por_categoria.sql` | `/analitica/por-categoria` | Barras horizontales |
| 3 | Tendencia temporal | Evolución diaria o semanal | `COUNT(*)` por `YEARWEEK(fecha_creacion, 3)` (semana ISO lunes-domingo) o `DATE()`; variación vs periodo anterior con `LAG()` | Majo | `ind3_tendencia.sql` | `/analitica/tendencia` | Línea |
| 4 | Tasa de resolución | Resueltos sobre total | `(Resuelto + Cerrado) / total × 100` | Evelyn | `ind4_tasa_resolucion.sql` | `/analitica/tasa-resolucion` | KPI + dona resueltos/pendientes |
| 5 | Tiempo promedio de resolución | Diferencias por categoría | `AVG(TIMESTAMPDIFF(MINUTE, fecha_creacion, fecha_resolucion)) / 60` solo Resuelto/Cerrado, por categoría (+ min y max) | Majo | `ind5_tiempo_resolucion.sql` | `/analitica/tiempo-resolucion` | KPI + barras |
| 6 | Categoría más recurrente | Problemas frecuentes | Ranking de categorías (`DENSE_RANK`) + top 3 títulos más repetidos por categoría (CTE + `ROW_NUMBER`) | Majo | `ind6_categoria_recurrente.sql` | `/analitica/categoria-recurrente` | KPI + tabla |
| 7 | Incidentes por prioridad | Nivel de urgencia | `COUNT(*)` por prioridad + %; orden `FIELD(prioridad,'Crítica','Alta','Media','Baja')` | Evelyn | `ind7_por_prioridad.sql` | `/analitica/por-prioridad` | Dona |

> Se usa `TIMESTAMPDIFF(MINUTE…)/60` y no `HOUR` para no truncar (1 h 45 min = 1.75 h, no 1 h).

## 2. Patrón único de filtros opcionales

Todas las consultas reciben **los mismos 4 parámetros en el mismo orden**: `[fecha_inicio, fecha_fin, categoria_id, prioridad]`, enviando `null` cuando no se filtra. `utils/filters.js` (Evelyn) construye ese arreglo una sola vez para todos los endpoints.

```sql
WHERE i.fecha_creacion >= COALESCE(?, '1970-01-01')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(?, INTERVAL 1 DAY), '9999-12-31')
  AND i.categoria_id   =  COALESCE(?, i.categoria_id)
  AND i.prioridad      =  COALESCE(?, i.prioridad)
```
- `DATE_ADD(fecha_fin, INTERVAL 1 DAY)` con `<` incluye todo el último día (hasta 23:59:59).
- `col = COALESCE(?, col)` es verdadero cuando el parámetro es `NULL` (funciona porque las columnas son NOT NULL).

## 3. Ejemplo completo (Ind 4) — referencia de estilo

```sql
-- ind4_tasa_resolucion.sql
SELECT
    COUNT(*)                                                         AS total,
    SUM(i.estado IN ('Resuelto','Cerrado'))                          AS resueltos,
    SUM(i.estado IN ('Abierto','En proceso'))                        AS pendientes,
    ROUND(SUM(i.estado IN ('Resuelto','Cerrado')) * 100 / NULLIF(COUNT(*), 0), 2) AS tasa_resolucion_pct
FROM incidentes i
WHERE i.fecha_creacion >= COALESCE(?, '1970-01-01')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(?, INTERVAL 1 DAY), '9999-12-31')
  AND i.categoria_id   =  COALESCE(?, i.categoria_id)
  AND i.prioridad      =  COALESCE(?, i.prioridad);
```
En MySQL una comparación vale 1/0, por eso `SUM(condición)` cuenta filas. Para probar en Workbench reemplazar `?` por `NULL` o por valores (`'2026-10-01'`, `'2026-10-31'`, `3`, `'Alta'`).

Para los porcentajes por grupo (Ind 1, 2, 7) usar la función ventana `SUM(COUNT(*)) OVER ()` como total del conjunto filtrado.

## 4. Verificación dashboard = SQL (Pruebas 4 y 5)

1. Elegir filtros en el dashboard (ej. octubre, Conectividad).
2. Ejecutar el `.sql` del indicador en Workbench con los mismos valores.
3. Captura lado a lado en `docs/pruebas/`. Los números deben ser idénticos.

## 5. Informe

Ver [INFORME_ANALITICA.md](INFORME_ANALITICA.md): por indicador → consulta, resultado real, gráfico, interpretación; y ≥ 3 conclusiones con la cifra que las respalda.

## 6. Decisiones de los indicadores 3, 5 y 6

- **Ind 3:** `inicio` es la primera fecha con incidentes del periodo, no necesariamente el lunes. `variacion` es la diferencia en cantidad con la fila anterior y la primera queda en `NULL`. El SQL no devuelve los periodos sin incidentes; la API los añade con total 0 (en la semana, con el lunes como `inicio`), de modo que `variacion` compara periodos consecutivos. La primera y la última semana pueden ser parciales según los datos.
- **Ind 5:** solo incidentes `Resuelto` o `Cerrado`; se agrupan por la fecha de creación, igual que el resto de filtros.
- **Ind 6:** las categorías empatadas comparten posición (`DENSE_RANK`); los títulos empatados se ordenan alfabéticamente y solo salen 3 por categoría (`ROW_NUMBER`). Una sola consulta devuelve las categorías y sus problemas; `posicion_categoria = 1` es la categoría más recurrente.
