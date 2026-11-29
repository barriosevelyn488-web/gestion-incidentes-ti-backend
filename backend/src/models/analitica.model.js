// [Evelyn · T30 · SQL parametrizado de Indicadores 1, 2, 4, 7 y tarjetas KPI (/resumen)]
import { pool } from '../config/db.js';

const WHERE_FILTROS = `
  WHERE i.fecha_creacion >= COALESCE(?, '1970-01-01 00:00:00')
    AND i.fecha_creacion <  COALESCE(DATE_ADD(?, INTERVAL 1 DAY), '9999-12-31 23:59:59')
    AND i.categoria_id   =  COALESCE(?, i.categoria_id)
    AND i.prioridad      =  COALESCE(?, i.prioridad)
`;

export async function consultarPorPeriodo(params4) {
  const sql = `
    SELECT
      DATE_FORMAT(i.fecha_creacion, '%Y-%m') AS periodo,
      COUNT(*) AS incidentes,
      SUM(COUNT(*)) OVER () AS total_global,
      ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS porcentaje
    FROM incidentes i
    ${WHERE_FILTROS}
    GROUP BY DATE_FORMAT(i.fecha_creacion, '%Y-%m')
    ORDER BY periodo ASC
  `;
  const [rows] = await pool.query(sql, params4);
  const total = rows.length > 0 ? Number(rows[0].total_global) : 0;

  return {
    data: rows.map((r) => ({
      periodo: r.periodo,
      incidentes: Number(r.incidentes),
      porcentaje: Number(r.porcentaje),
    })),
    meta: { total },
  };
}

export async function consultarPorCategoria(params4) {
  const sql = `
    SELECT
      c.id AS categoria_id,
      c.nombre AS categoria,
      COUNT(i.id) AS frecuencia,
      ROUND(COUNT(i.id) * 100.0 / NULLIF(SUM(COUNT(i.id)) OVER (), 0), 2) AS porcentaje
    FROM incidentes i
    INNER JOIN categorias c ON c.id = i.categoria_id
    ${WHERE_FILTROS}
    GROUP BY c.id, c.nombre
    ORDER BY frecuencia DESC, c.nombre ASC
  `;
  const [rows] = await pool.query(sql, params4);
  return rows.map((r) => ({
    categoria_id: Number(r.categoria_id),
    categoria: r.categoria,
    frecuencia: Number(r.frecuencia),
    porcentaje: Number(r.porcentaje),
  }));
}

export async function consultarTasaResolucion(params4) {
  const sql = `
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
    ${WHERE_FILTROS}
  `;
  const [rows] = await pool.query(sql, params4);
  const fila = rows[0] || {};
  return {
    total: Number(fila.total || 0),
    resueltos: Number(fila.resueltos || 0),
    pendientes: Number(fila.pendientes || 0),
    tasa_resolucion_pct: Number(fila.tasa_resolucion_pct || 0),
  };
}

export async function consultarPorPrioridad(params4) {
  const sql = `
    SELECT
      i.prioridad,
      COUNT(*) AS frecuencia,
      ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS porcentaje
    FROM incidentes i
    ${WHERE_FILTROS}
    GROUP BY i.prioridad
    ORDER BY FIELD(i.prioridad, 'Crítica', 'Alta', 'Media', 'Baja')
  `;
  const [rows] = await pool.query(sql, params4);
  return rows.map((r) => ({
    prioridad: r.prioridad,
    frecuencia: Number(r.frecuencia),
    porcentaje: Number(r.porcentaje),
  }));
}

export async function consultarPromedioHorasGlobal(params4) {
  const sql = `
    SELECT
      COALESCE(
        ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion) / 60.0), 2),
      0) AS promedio_horas
    FROM incidentes i
    ${WHERE_FILTROS}
      AND i.estado IN ('Resuelto', 'Cerrado')
      AND i.fecha_resolucion IS NOT NULL
  `;
  const [rows] = await pool.query(sql, params4);
  return Number(rows[0]?.promedio_horas || 0);
}
