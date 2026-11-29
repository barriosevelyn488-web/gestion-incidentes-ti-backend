-- [Evelyn · T22 · Indicador 7: Incidentes por prioridad (distribución del nivel de urgencia)]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL;
SET @fecha_fin    = NULL;
SET @categoria_id = NULL;
SET @prioridad    = NULL;

SELECT
    i.prioridad,
    COUNT(*) AS frecuencia,
    ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS porcentaje
FROM incidentes i
WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
  AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
  AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
GROUP BY i.prioridad
ORDER BY FIELD(i.prioridad, 'Crítica', 'Alta', 'Media', 'Baja');
