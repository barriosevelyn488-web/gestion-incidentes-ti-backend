-- [Majo · T23 · Indicador 6: Categoría más recurrente y problemas frecuentes]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL; -- Ej: '2026-10-01'
SET @fecha_fin    = NULL; -- Ej: '2026-10-31'
SET @categoria_id = NULL; -- Ej: 3
SET @prioridad    = NULL; -- Ej: 'Alta'

-- posicion_categoria = 1 marca la categoría más recurrente.
-- Por cada categoría salen sus 3 títulos más repetidos (empates en orden alfabético).
WITH base AS (
    SELECT i.categoria_id, i.titulo
    FROM incidentes i
    WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
      AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
      AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
      AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
),
categorias_ordenadas AS (
    SELECT
        categoria_id,
        COUNT(*) AS total,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS porcentaje,
        DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) AS posicion
    FROM base
    GROUP BY categoria_id
),
problemas AS (
    SELECT
        categoria_id,
        titulo AS problema,
        COUNT(*) AS ocurrencias,
        ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY COUNT(*) DESC, titulo) AS fila
    FROM base
    GROUP BY categoria_id, titulo
)
SELECT
    co.posicion AS posicion_categoria,
    c.nombre AS categoria,
    co.total AS total_categoria,
    co.porcentaje AS porcentaje_categoria,
    p.problema,
    p.ocurrencias,
    ROUND(p.ocurrencias * 100.0 / co.total, 2) AS porcentaje_en_categoria
FROM categorias_ordenadas co
INNER JOIN categorias c ON c.id = co.categoria_id
INNER JOIN problemas p ON p.categoria_id = co.categoria_id AND p.fila <= 3
ORDER BY co.posicion, c.nombre, p.fila;
