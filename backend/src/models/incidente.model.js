// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';
import { Incidente } from '../entities/Incidente.js';

export class IncidenteModel extends BaseModel {
  armarFiltros(filtros = {}) {
    const condiciones = [];
    const params = [];

    if (filtros.categoriaId) {
      condiciones.push('i.categoria_id = ?');
      params.push(filtros.categoriaId);
    }
    if (filtros.prioridad) {
      condiciones.push('i.prioridad = ?');
      params.push(filtros.prioridad);
    }
    if (filtros.estado) {
      condiciones.push('i.estado = ?');
      params.push(filtros.estado);
    }
    if (filtros.fechaInicio) {
      condiciones.push('i.fecha_creacion >= ?');
      params.push(`${filtros.fechaInicio} 00:00:00`);
    }
    if (filtros.fechaFin) {
      condiciones.push('i.fecha_creacion <= ?');
      params.push(`${filtros.fechaFin} 23:59:59`);
    }
    if (filtros.q) {
      condiciones.push('(i.titulo LIKE ? OR i.descripcion LIKE ?)');
      const busqueda = `%${filtros.q}%`;
      params.push(busqueda, busqueda);
    }
    if (filtros.usuarioId) {
      condiciones.push('i.usuario_id = ?');
      params.push(filtros.usuarioId);
    }

    const whereSql = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    return { whereSql, params };
  }

  async listar(filtros, { limit, offset }) {
    const { whereSql, params } = this.armarFiltros(filtros);

    const [conteoRows] = await this.query(
      `SELECT COUNT(*) AS total FROM incidentes i ${whereSql}`,
      params
    );
    const total = Number(conteoRows[0]?.total || 0);

    const sql = `
      SELECT
        i.id,
        i.titulo,
        i.descripcion,
        i.categoria_id,
        c.nombre AS categoria_nombre,
        i.prioridad,
        i.estado,
        i.fecha_creacion,
        i.fecha_resolucion,
        i.usuario_id,
        u.nombre AS usuario_nombre,
        u.area AS usuario_area
      FROM incidentes i
      JOIN categorias c ON i.categoria_id = c.id
      JOIN usuarios u ON i.usuario_id = u.id
      ${whereSql}
      ORDER BY i.fecha_creacion DESC, i.id DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await this.query(sql, [...params, limit, offset]);
    return {
      items: rows.map((row) => new Incidente(row).toJSON()),
      total,
    };
  }

  async buscarPorId(id) {
    const sql = `
      SELECT
        i.id,
        i.titulo,
        i.descripcion,
        i.categoria_id,
        c.nombre AS categoria_nombre,
        i.prioridad,
        i.estado,
        i.fecha_creacion,
        i.fecha_resolucion,
        i.usuario_id,
        u.nombre AS usuario_nombre,
        u.area AS usuario_area
      FROM incidentes i
      JOIN categorias c ON i.categoria_id = c.id
      JOIN usuarios u ON i.usuario_id = u.id
      WHERE i.id = ?
      LIMIT 1
    `;
    const [rows] = await this.query(sql, [id]);
    return rows[0] ? new Incidente(rows[0]).toJSON() : null;
  }

  async crear({ titulo, descripcion, categoriaId, prioridad, estado, usuarioId }) {
    const resuelto = estado === 'Resuelto' || estado === 'Cerrado';
    const sql = resuelto
      ? `INSERT INTO incidentes
           (titulo, descripcion, categoria_id, prioridad, estado, fecha_resolucion, usuario_id)
         VALUES (?, ?, ?, ?, ?, NOW(), ?)`
      : `INSERT INTO incidentes
           (titulo, descripcion, categoria_id, prioridad, estado, fecha_resolucion, usuario_id)
         VALUES (?, ?, ?, ?, ?, NULL, ?)`;

    const [result] = await this.query(sql, [
      titulo,
      descripcion,
      categoriaId,
      prioridad,
      estado,
      usuarioId,
    ]);
    return result.insertId;
  }

  async actualizarEstado(id, nuevoEstado) {
    const resuelto = nuevoEstado === 'Resuelto' || nuevoEstado === 'Cerrado';
    const sql = resuelto
      ? `UPDATE incidentes
         SET estado = ?, fecha_resolucion = IFNULL(fecha_resolucion, NOW())
         WHERE id = ?`
      : `UPDATE incidentes
         SET estado = ?, fecha_resolucion = NULL
         WHERE id = ?`;

    await this.query(sql, [nuevoEstado, id]);
  }
}

export const incidenteModel = new IncidenteModel();
export default IncidenteModel;
