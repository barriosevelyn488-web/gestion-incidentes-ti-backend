-- [Evelyn · T22 · Indicador 1: Total de incidentes y distribución por periodo mensual]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL; -- Ej: '2026-10-01'
SET @fecha_fin    = NULL; -- Ej: '2026-10-31'
SET @categoria_id = NULL; -- Ej: 3
SET @prioridad    = NULL; -- Ej: 'Alta'

SELECT
    DATE_FORMAT(i.fecha_creacion, '%Y-%m') AS periodo,
    COUNT(*) AS incidentes,
    SUM(COUNT(*)) OVER () AS total_global,
    ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS porcentaje
FROM incidentes i
WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
  AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
  AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
GROUP BY DATE_FORMAT(i.fecha_creacion, '%Y-%m')
ORDER BY periodo ASC;
