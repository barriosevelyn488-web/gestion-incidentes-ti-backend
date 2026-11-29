-- [Majo · T23 · Indicador 5: Tiempo promedio de resolución por categoría, en horas]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL; -- Ej: '2026-10-01'
SET @fecha_fin    = NULL; -- Ej: '2026-10-31'
SET @categoria_id = NULL; -- Ej: 3
SET @prioridad    = NULL; -- Ej: 'Alta'

-- Solo cuentan los incidentes Resuelto o Cerrado.
-- Se mide en minutos y se divide entre 60 para no truncar las horas.
SELECT
    c.nombre AS categoria,
    COUNT(*) AS resueltos,
    ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS promedio_horas,
    ROUND(MIN(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS min_horas,
    ROUND(MAX(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS max_horas
FROM incidentes i
INNER JOIN categorias c ON c.id = i.categoria_id
WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
  AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
  AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
  AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
  AND i.estado IN ('Resuelto', 'Cerrado')
GROUP BY c.id, c.nombre
ORDER BY promedio_horas DESC, c.nombre;
