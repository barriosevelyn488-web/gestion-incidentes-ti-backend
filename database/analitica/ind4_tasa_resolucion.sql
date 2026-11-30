-- Autora: Evelyn Barrios
USE gestion_incidentes_ti;

-- Indicador 4: Tasa de resolución (resueltos y cerrados frente al total)
SELECT
  COUNT(*) AS total,
  SUM(CASE WHEN estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) AS resueltos,
  SUM(CASE WHEN estado IN ('Abierto', 'En proceso') THEN 1 ELSE 0 END) AS pendientes,
  ROUND(
    SUM(CASE WHEN estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) * 100 / COUNT(*),
    2
  ) AS tasa_resolucion_pct
FROM incidentes;
