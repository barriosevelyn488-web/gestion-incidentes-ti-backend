// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';

export class AnaliticaModel extends BaseModel {
  armarWhere([fechaInicio, fechaFin, categoriaId, prioridad] = []) {
    const condiciones = [];
    const valores = [];

    if (fechaInicio) {
      condiciones.push('i.fecha_creacion >= ?');
      valores.push(`${fechaInicio} 00:00:00`);
    }
    if (fechaFin) {
      condiciones.push('i.fecha_creacion <= ?');
      valores.push(`${fechaFin} 23:59:59`);
    }
    if (categoriaId) {
      condiciones.push('i.categoria_id = ?');
      valores.push(categoriaId);
    }
    if (prioridad) {
      condiciones.push('i.prioridad = ?');
      valores.push(prioridad);
    }

    const whereSql = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    return { whereSql, valores };
  }

  calcularPorcentaje(cantidad, total) {
    if (!total) return 0;
    return Number(((cantidad * 100) / total).toFixed(2));
  }

  async obtenerTotal(whereSql, valores) {
    const [rows] = await this.query(
      `SELECT COUNT(*) AS total FROM incidentes i ${whereSql}`,
      valores
    );
    return Number(rows[0]?.total || 0);
  }

  async porPeriodo(filtros4) {
    const { whereSql, valores } = this.armarWhere(filtros4);
    const total = await this.obtenerTotal(whereSql, valores);

    const [rows] = await this.query(
      `SELECT
         DATE_FORMAT(i.fecha_creacion, '%Y-%m') AS periodo,
         COUNT(*) AS incidentes
       FROM incidentes i
       ${whereSql}
       GROUP BY periodo
       ORDER BY periodo ASC`,
      valores
    );

    return {
      data: rows.map((r) => {
        const incidentes = Number(r.incidentes);
        return {
          periodo: r.periodo,
          incidentes,
          porcentaje: this.calcularPorcentaje(incidentes, total),
        };
      }),
      meta: { total },
    };
  }

  async porCategoria(filtros4) {
    const { whereSql, valores } = this.armarWhere(filtros4);
    const total = await this.obtenerTotal(whereSql, valores);

    const [rows] = await this.query(
      `SELECT
         c.id AS categoria_id,
         c.nombre AS categoria,
         COUNT(i.id) AS frecuencia
       FROM incidentes i
       JOIN categorias c ON i.categoria_id = c.id
       ${whereSql}
       GROUP BY c.id, c.nombre
       ORDER BY frecuencia DESC, c.nombre ASC`,
      valores
    );

    return rows.map((r) => {
      const frecuencia = Number(r.frecuencia);
      return {
        categoria_id: Number(r.categoria_id),
        categoria: r.categoria,
        frecuencia,
        porcentaje: this.calcularPorcentaje(frecuencia, total),
      };
    });
  }

  async tasaResolucion(filtros4) {
    const { whereSql, valores } = this.armarWhere(filtros4);

    const [rows] = await this.query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN i.estado IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) AS resueltos,
         SUM(CASE WHEN i.estado NOT IN ('Resuelto', 'Cerrado') THEN 1 ELSE 0 END) AS pendientes
       FROM incidentes i
       ${whereSql}`,
      valores
    );

    const total = Number(rows[0]?.total || 0);
    const resueltos = Number(rows[0]?.resueltos || 0);
    const pendientes = Number(rows[0]?.pendientes || 0);

    return {
      total,
      resueltos,
      pendientes,
      tasa_resolucion_pct: this.calcularPorcentaje(resueltos, total),
    };
  }

  async porPrioridad(filtros4) {
    const { whereSql, valores } = this.armarWhere(filtros4);
    const total = await this.obtenerTotal(whereSql, valores);

    const [rows] = await this.query(
      `SELECT
         i.prioridad,
         COUNT(*) AS frecuencia
       FROM incidentes i
       ${whereSql}
       GROUP BY i.prioridad
       ORDER BY FIELD(i.prioridad, 'Crítica', 'Alta', 'Media', 'Baja')`,
      valores
    );

    return rows.map((r) => {
      const frecuencia = Number(r.frecuencia);
      return {
        prioridad: r.prioridad,
        frecuencia,
        porcentaje: this.calcularPorcentaje(frecuencia, total),
      };
    });
  }

  async promedioHorasResolucion(filtros4) {
    const { whereSql, valores } = this.armarWhere(filtros4);
    const filtroResueltos = whereSql
      ? `${whereSql} AND i.estado IN ('Resuelto', 'Cerrado') AND i.fecha_resolucion IS NOT NULL`
      : "WHERE i.estado IN ('Resuelto', 'Cerrado') AND i.fecha_resolucion IS NOT NULL";

    const [rows] = await this.query(
      `SELECT ROUND(AVG(TIMESTAMPDIFF(MINUTE, i.fecha_creacion, i.fecha_resolucion) / 60), 2) AS promedio_horas
       FROM incidentes i
       ${filtroResueltos}`,
      valores
    );

    return Number(rows[0]?.promedio_horas || 0);
  }
}

export const analiticaModel = new AnaliticaModel();
export default AnaliticaModel;
