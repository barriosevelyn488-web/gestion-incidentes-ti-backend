// [Evelyn · T29 · SQL de calificaciones de respuestas IA (1 a 5)]
import { pool } from '../config/db.js';

export async function buscarCalificacionPorRespuestaId(respuestaId) {
  const [rows] = await pool.query(
    `SELECT id, respuesta_id, puntuacion, comentario, fecha_calificacion
     FROM calificaciones
     WHERE respuesta_id = ?
     LIMIT 1`,
    [respuestaId],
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

export async function insertarCalificacion({ respuestaId, puntuacion, comentario }) {
  const [result] = await pool.query(
    `INSERT INTO calificaciones (respuesta_id, puntuacion, comentario)
     VALUES (?, ?, ?)`,
    [respuestaId, puntuacion, comentario ?? null],
  );
  return buscarCalificacionPorRespuestaId(respuestaId) || { id: result.insertId };
}
