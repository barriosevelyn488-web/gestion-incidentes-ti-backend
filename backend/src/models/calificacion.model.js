// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';

export class CalificacionModel extends BaseModel {
  async existeRespuesta(respuestaId) {
    const [rows] = await this.query(
      'SELECT id FROM respuestas_ia WHERE id = ? LIMIT 1',
      [respuestaId]
    );
    return Boolean(rows[0]);
  }

  async obtenerPropietarioRespuesta(respuestaId) {
    const [rows] = await this.query(
      `SELECT i.usuario_id
       FROM respuestas_ia r
       JOIN consultas_ia c ON r.consulta_id = c.id
       JOIN incidentes i ON c.incidente_id = i.id
       WHERE r.id = ?
       LIMIT 1`,
      [respuestaId]
    );
    return rows[0] ? Number(rows[0].usuario_id) : null;
  }

  async buscarPorRespuestaId(respuestaId) {
    const [rows] = await this.query(
      'SELECT id, respuesta_id, puntuacion, comentario, fecha_calificacion FROM calificaciones WHERE respuesta_id = ? LIMIT 1',
      [respuestaId]
    );
    if (!rows[0]) return null;

    return {
      id: rows[0].id,
      respuesta_id: rows[0].respuesta_id,
      puntuacion: Number(rows[0].puntuacion),
      comentario: rows[0].comentario,
      fecha_calificacion: String(rows[0].fecha_calificacion).replace(' ', 'T'),
    };
  }

  async crear({ respuestaId, puntuacion, comentario }) {
    await this.query(
      'INSERT INTO calificaciones (respuesta_id, puntuacion, comentario) VALUES (?, ?, ?)',
      [respuestaId, puntuacion, comentario ?? null]
    );
    return this.buscarPorRespuestaId(respuestaId);
  }
}

export const calificacionModel = new CalificacionModel();
export default CalificacionModel;
