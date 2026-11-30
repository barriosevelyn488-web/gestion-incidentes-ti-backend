-- Autora: Evelyn Barrios
USE gestion_incidentes_ti;

-- Indicador 1: Total de incidentes agrupados por mes y su porcentaje
SELECT
  DATE_FORMAT(fecha_creacion, '%Y-%m') AS periodo,
  COUNT(*) AS incidentes,
  ROUND(COUNT(*) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes
GROUP BY periodo
ORDER BY periodo ASC;
