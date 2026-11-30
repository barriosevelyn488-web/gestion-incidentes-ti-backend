-- Autora: Evelyn Barrios
USE gestion_incidentes_ti;

-- Indicador 7: Cantidad y porcentaje de incidentes según prioridad
SELECT
  prioridad,
  COUNT(*) AS frecuencia,
  ROUND(COUNT(*) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes
GROUP BY prioridad
ORDER BY FIELD(prioridad, 'Crítica', 'Alta', 'Media', 'Baja');
