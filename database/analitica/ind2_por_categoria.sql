-- Autora: Evelyn Barrios
USE gestion_incidentes_ti;

-- Indicador 2: Cantidad de incidentes por categoría y su porcentaje
SELECT
  c.id AS categoria_id,
  c.nombre AS categoria,
  COUNT(i.id) AS frecuencia,
  ROUND(COUNT(i.id) * 100 / (SELECT COUNT(*) FROM incidentes), 2) AS porcentaje
FROM incidentes i
JOIN categorias c ON i.categoria_id = c.id
GROUP BY c.id, c.nombre
ORDER BY frecuencia DESC, c.nombre ASC;
