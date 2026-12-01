// Autora: Evelyn Barrios
// Historial del ticket: tabla incidente_eventos (database/06_tickets_kanban.sql).
import { BaseModel } from './base.model.js';
import { BaseEntity } from '../entities/BaseEntity.js';

const SELECT_EVENTO = `
  SELECT
    e.id,
    e.incidente_id,
    e.tipo,
    e.estado_anterior,
    e.estado_nuevo,
    e.comentario,
    e.fecha,
    u.id AS usuario_id,
    u.nombre AS usuario_nombre,
    u.rol AS usuario_rol
  FROM incidente_eventos e
  LEFT JOIN usuarios u ON e.usuario_id = u.id
`;

export class EventoModel extends BaseModel {
  constructor() {
    super();
    this.formato = new BaseEntity();
  }

  aJson(row) {
    return {
      id: row.id,
      incidente_id: row.incidente_id,
      tipo: row.tipo,
      estado_anterior: row.estado_anterior,
      estado_nuevo: row.estado_nuevo,
      comentario: row.comentario,
      fecha: this.formato.formatearFecha(row.fecha),
      usuario: row.usuario_id
        ? { id: row.usuario_id, nombre: row.usuario_nombre, rol: row.usuario_rol }
        : null,
    };
  }

  /** Inserta un evento y devuelve su id. Acepta la conexión de una transacción. */
  async registrar(
    { incidenteId, usuarioId = null, tipo, estadoAnterior = null, estadoNuevo = null, comentario = null },
    conexion = null
  ) {
    const [result] = await this.query(
      `INSERT INTO incidente_eventos
         (incidente_id, usuario_id, tipo, estado_anterior, estado_nuevo, comentario)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [incidenteId, usuarioId, tipo, estadoAnterior, estadoNuevo, comentario],
      conexion
    );
    return result.insertId;
  }

  async buscarPorId(id) {
    const [rows] = await this.query(`${SELECT_EVENTO} WHERE e.id = ? LIMIT 1`, [id]);
    return rows[0] ? this.aJson(rows[0]) : null;
  }

  async listarPorIncidente(incidenteId) {
    const [rows] = await this.query(
      `${SELECT_EVENTO} WHERE e.incidente_id = ? ORDER BY e.fecha ASC, e.id ASC`,
      [incidenteId]
    );
    return rows.map((row) => this.aJson(row));
  }
}

export const eventoModel = new EventoModel();
export default EventoModel;
