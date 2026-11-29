-- [Evelyn · T22 · Indicador 2: Incidentes por categoría (frecuencia y porcentaje)]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL;
SET @fecha_fin    = NULL;
SET @categoria_id = NULL;
SET @prioridad    = NULL;

SELECT
    c.id AS categoria_id,
    c.nombre AS categoria,
    COUNT(i.id) AS frecuencia,
    ROUND(COUNT(i.id) * 100.0 / NULLIF(SUM(COUNT(i.id)) OVER (), 0), 2) AS porcentaje
FROM incidentes i
INNER JOIN categorias c ON c.id = i.categoria_id
WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
  AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
  AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
GROUP BY c.id, c.nombre
ORDER BY frecuencia DESC, c.nombre ASC;
