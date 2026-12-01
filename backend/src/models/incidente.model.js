// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';
import { Incidente } from '../entities/Incidente.js';

/** Columnas comunes del ticket para el Kanban y el radar. */
const SELECT_INCIDENTE = `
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
`;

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

  async actualizarEstado(id, nuevoEstado, conexion = null) {
    const resuelto = nuevoEstado === 'Resuelto' || nuevoEstado === 'Cerrado';
    const sql = resuelto
      ? `UPDATE incidentes
         SET estado = ?, fecha_resolucion = IFNULL(fecha_resolucion, NOW())
         WHERE id = ?`
      : `UPDATE incidentes
         SET estado = ?, fecha_resolucion = NULL
         WHERE id = ?`;

    await this.query(sql, [nuevoEstado, id], conexion);
  }

  /** Edita solo los campos presentes: titulo, descripcion, categoriaId, prioridad. */
  async actualizar(id, campos) {
    const columnas = {
      titulo: 'titulo',
      descripcion: 'descripcion',
      categoriaId: 'categoria_id',
      prioridad: 'prioridad',
    };
    const sets = [];
    const params = [];
    for (const [clave, columna] of Object.entries(columnas)) {
      if (campos[clave] !== undefined) {
        sets.push(`${columna} = ?`);
        params.push(campos[clave]);
      }
    }
    if (sets.length === 0) return;
    await this.query(`UPDATE incidentes SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  }

  /** Borra el ticket; consultas IA y eventos se eliminan en cascada. */
  async eliminar(id) {
    await this.query('DELETE FROM incidentes WHERE id = ?', [id]);
  }

  /**
   * Tickets del Kanban (estados de soporte). Cerrado trae solo los 20 más recientes.
   * Devuelve { items, totales } donde totales cuenta todos los tickets por estado.
   */
  async listarTablero(filtros = {}) {
    const { whereSql, params } = this.armarFiltros(filtros);
    const unir = (condicion) => (whereSql ? `${whereSql} AND ${condicion}` : `WHERE ${condicion}`);
    const orden = "FIELD(i.prioridad, 'Crítica', 'Alta', 'Media', 'Baja'), i.fecha_creacion ASC, i.id ASC";

    const [activos] = await this.query(
      `${SELECT_INCIDENTE} ${unir("i.estado IN ('En revisión', 'En proceso', 'En espera', 'Resuelto')")}
       ORDER BY ${orden}`,
      params
    );
    const [cerrados] = await this.query(
      `${SELECT_INCIDENTE} ${unir("i.estado = 'Cerrado'")}
       ORDER BY i.fecha_resolucion DESC, i.id DESC
       LIMIT 20`,
      params
    );
    const [conteos] = await this.query(
      `SELECT i.estado, COUNT(*) AS total FROM incidentes i
       ${unir("i.estado <> 'Abierto'")}
       GROUP BY i.estado`,
      params
    );

    const totales = {};
    for (const fila of conteos) {
      totales[fila.estado] = Number(fila.total);
    }
    return {
      items: [...activos, ...cerrados].map((row) => new Incidente(row).toJSON()),
      totales,
    };
  }

  /** Tickets activos (no resueltos ni cerrados) con las horas que llevan abiertos. */
  async listarRadar(filtros = {}) {
    const { whereSql, params } = this.armarFiltros(filtros);
    const condicion = "i.estado NOT IN ('Resuelto', 'Cerrado')";
    const [rows] = await this.query(
      `SELECT base.*, TIMESTAMPDIFF(HOUR, base.fecha_creacion, NOW()) AS horas_abierto
       FROM (${SELECT_INCIDENTE} ${whereSql ? `${whereSql} AND ${condicion}` : `WHERE ${condicion}`}) base
       ORDER BY FIELD(base.prioridad, 'Crítica', 'Alta', 'Media', 'Baja'), base.fecha_creacion ASC`,
      params
    );
    return rows.map((row) => ({
      ...new Incidente(row).toJSON(),
      horas_abierto: Number(row.horas_abierto),
    }));
  }
}

export const incidenteModel = new IncidenteModel();
export default IncidenteModel;
