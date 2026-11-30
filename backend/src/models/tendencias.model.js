// [Majo · T31 · SQL de Ind 3, 5 y 6 (las mismas consultas de database/analitica/)]
import { BaseModel } from './base.model.js';

// Mismo patrón de 4 filtros opcionales: [fecha_inicio, fecha_fin, categoria_id, prioridad].
const WHERE_FILTROS = `
  WHERE i.fecha_creacion >= COALESCE(?, '1970-01-01 00:00:00')
    AND i.fecha_creacion <  COALESCE(DATE_ADD(?, INTERVAL 1 DAY), '9999-12-31 23:59:59')
    AND i.categoria_id   =  COALESCE(?, i.categoria_id)
    AND i.prioridad      =  COALESCE(?, i.prioridad)
`;

// Una entrada por granularidad: para agregar otra no se cambia ningún método.
const SQL_TENDENCIA = {
  semana: `
    WITH semanas AS (
      SELECT YEARWEEK(i.fecha_creacion, 3) AS semana,
             MIN(DATE(i.fecha_creacion)) AS inicio,
             COUNT(*) AS total
      FROM incidentes i
      ${WHERE_FILTROS}
      GROUP BY YEARWEEK(i.fecha_creacion, 3)
    )
    SELECT CONCAT(LEFT(semana, 4), '-W', RIGHT(semana, 2)) AS periodo,
           inicio, total,
           total - LAG(total) OVER (ORDER BY semana) AS variacion
    FROM semanas
    ORDER BY semana
  `,
  dia: `
    WITH dias AS (
      SELECT DATE(i.fecha_creacion) AS dia, COUNT(*) AS total
      FROM incidentes i
      ${WHERE_FILTROS}
      GROUP BY DATE(i.fecha_creacion)
    )
    SELECT dia AS periodo, dia AS inicio, total,
           total - LAG(total) OVER (ORDER BY dia) AS variacion
    FROM dias
    ORDER BY dia
  `,
};

export const GRANULARIDADES = Object.keys(SQL_TENDENCIA);

const SQL_TIEMPO_RESOLUCION = `
  SELECT c.nombre AS categoria,
         COUNT(*) AS resueltos,
         ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS promedio_horas,
         ROUND(MIN(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS min_horas,
         ROUND(MAX(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion)) / 60, 2) AS max_horas
  FROM incidentes i
  INNER JOIN categorias c ON c.id = i.categoria_id
  ${WHERE_FILTROS}
    AND i.estado IN ('Resuelto', 'Cerrado')
  GROUP BY c.id, c.nombre
  ORDER BY promedio_horas DESC, c.nombre
`;

const SQL_CATEGORIA_RECURRENTE = `
  WITH base AS (
    SELECT i.categoria_id, i.titulo
    FROM incidentes i
    ${WHERE_FILTROS}
  ),
  categorias_ordenadas AS (
    SELECT categoria_id,
           COUNT(*) AS total,
           ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS porcentaje,
           DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) AS posicion
    FROM base
    GROUP BY categoria_id
  ),
  problemas AS (
    SELECT categoria_id, titulo AS problema, COUNT(*) AS ocurrencias,
           ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY COUNT(*) DESC, titulo) AS fila
    FROM base
    GROUP BY categoria_id, titulo
  )
  SELECT co.posicion AS posicion_categoria,
         c.nombre AS categoria,
         co.total AS total_categoria,
         co.porcentaje AS porcentaje_categoria,
         p.problema,
         p.ocurrencias,
         ROUND(p.ocurrencias * 100.0 / co.total, 2) AS porcentaje_en_categoria
  FROM categorias_ordenadas co
  INNER JOIN categorias c ON c.id = co.categoria_id
  INNER JOIN problemas p ON p.categoria_id = co.categoria_id AND p.fila <= 3
  ORDER BY co.posicion, c.nombre, p.fila
`;

export class TendenciasModel extends BaseModel {
  tendencia(filtros4, granularidad) {
    return this.consultar(SQL_TENDENCIA[granularidad], filtros4);
  }

  tiempoResolucion(filtros4) {
    return this.consultar(SQL_TIEMPO_RESOLUCION, filtros4);
  }

  categoriaRecurrente(filtros4) {
    return this.consultar(SQL_CATEGORIA_RECURRENTE, filtros4);
  }

  async consultar(sql, params) {
    const [filas] = await this.query(sql, params);
    return filas;
  }
}

export const tendenciasModel = new TendenciasModel();
export default TendenciasModel;
