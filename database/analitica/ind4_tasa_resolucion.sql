-- [Evelyn · T22 · Indicador 4: Tasa de resolución (resueltos y cerrados sobre el total)]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL;
SET @fecha_fin    = NULL;
SET @categoria_id = NULL;
SET @prioridad    = NULL;

SELECT
    COUNT(*) AS total,
    COALESCE(SUM(CASE WHEN i.estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END), 0) AS resueltos,
    COALESCE(SUM(CASE WHEN i.estado IN ('Abierto', 'En proceso') THEN 1 ELSE 0 END), 0) AS pendientes,
    COALESCE(
        ROUND(
            SUM(CASE WHEN i.estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) * 100.0
            / NULLIF(COUNT(*), 0),
        2),
    0) AS tasa_resolucion_pct
FROM incidentes i
WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
  AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
  AND i.prioridad      =  COALESCE(@prioridad, i.prioridad);
