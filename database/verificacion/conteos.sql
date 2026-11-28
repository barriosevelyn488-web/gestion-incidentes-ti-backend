-- [Majo · T08 · Conteos y coherencia de la semilla]

USE gestion_incidentes_ti;

-- Esperado: 10, 5, 25, 150
SELECT 'usuarios' AS tabla, COUNT(*) AS total FROM usuarios
UNION ALL SELECT 'categorias', COUNT(*) FROM categorias
UNION ALL SELECT 'articulos', COUNT(*) FROM articulos_conocimiento
UNION ALL SELECT 'incidentes', COUNT(*) FROM incidentes;

-- Esperado: Activo/1 = 22, Borrador/0 = 2, Inactivo/1 = 1
SELECT estado, verificado, COUNT(*) AS total
FROM articulos_conocimiento
GROUP BY estado, verificado;

-- Reparto de artículos e incidentes por categoría
SELECT c.nombre,
       (SELECT COUNT(*) FROM articulos_conocimiento a WHERE a.categoria_id = c.id) AS articulos,
       (SELECT COUNT(*) FROM incidentes i WHERE i.categoria_id = c.id) AS incidentes
FROM categorias c
ORDER BY incidentes DESC;

SELECT estado, COUNT(*) AS total FROM incidentes GROUP BY estado;
SELECT prioridad, COUNT(*) AS total FROM incidentes GROUP BY prioridad;
SELECT MIN(fecha_creacion) AS desde, MAX(fecha_creacion) AS hasta FROM incidentes;

-- Esperado: 0 (fechas incoherentes con el estado)
SELECT COUNT(*) AS incoherentes
FROM incidentes
WHERE (estado IN ('Resuelto', 'Cerrado')
       AND (fecha_resolucion IS NULL OR fecha_resolucion < fecha_creacion))
   OR (estado IN ('Abierto', 'En proceso') AND fecha_resolucion IS NOT NULL);
