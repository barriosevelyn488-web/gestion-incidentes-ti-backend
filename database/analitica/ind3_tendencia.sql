-- [Majo · T23 · Indicador 3: Tendencia temporal semanal y diaria]
-- Ejecutable directo en MySQL Workbench cambiando las variables de filtro (NULL = sin filtro):

USE gestion_incidentes_ti;

SET @fecha_inicio = NULL; -- Ej: '2026-10-01'
SET @fecha_fin    = NULL; -- Ej: '2026-10-31'
SET @categoria_id = NULL; -- Ej: 3
SET @prioridad    = NULL; -- Ej: 'Alta'

-- Semanal: semana ISO (modo 3, de lunes a domingo).
-- inicio es la primera fecha con incidentes dentro de la semana.
-- variacion es la diferencia con la fila anterior; la primera queda en NULL.
-- La API añade además, con total 0, las semanas o días sin incidentes entre el primero y el último.
WITH semanas AS (
    SELECT
        YEARWEEK(i.fecha_creacion, 3) AS semana,
        MIN(DATE(i.fecha_creacion)) AS inicio,
        COUNT(*) AS total
    FROM incidentes i
    WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
      AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
      AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
      AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
    GROUP BY YEARWEEK(i.fecha_creacion, 3)
)
SELECT
    CONCAT(LEFT(semana, 4), '-W', RIGHT(semana, 2)) AS periodo,
    inicio,
    total,
    total - LAG(total) OVER (ORDER BY semana) AS variacion
FROM semanas
ORDER BY semana;

-- Diaria: solo aparecen los días que tienen incidentes.
WITH dias AS (
    SELECT
        DATE(i.fecha_creacion) AS dia,
        COUNT(*) AS total
    FROM incidentes i
    WHERE i.fecha_creacion >= COALESCE(@fecha_inicio, '1970-01-01 00:00:00')
      AND i.fecha_creacion <  COALESCE(DATE_ADD(@fecha_fin, INTERVAL 1 DAY), '9999-12-31 23:59:59')
      AND i.categoria_id   =  COALESCE(@categoria_id, i.categoria_id)
      AND i.prioridad      =  COALESCE(@prioridad, i.prioridad)
    GROUP BY DATE(i.fecha_creacion)
)
SELECT
    dia AS periodo,
    dia AS inicio,
    total,
    total - LAG(total) OVER (ORDER BY dia) AS variacion
FROM dias
ORDER BY dia;
