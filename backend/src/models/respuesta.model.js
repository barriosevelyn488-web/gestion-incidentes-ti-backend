// [Evelyn · T28 · SQL transaccional de respuestas_ia y fuentes_respuesta]
import { pool } from '../config/db.js';

export async function buscarRespuestaPorId(id) {
  const [rows] = await pool.query(
    'SELECT id, consulta_id, respuesta, pasos, fecha_respuesta FROM respuestas_ia WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] || null;
}

/**
 * Ejecutado dentro de conTransaccion(): inserta la respuesta, sus fuentes verificadas
 * y actualiza la consulta a 'Respondida' en un único paso atómico.
 */
export async function guardarRespuestaYFuentesTx(
  connection,
  { consultaId, solucionSugerida, pasos, fuentes },
) {
  const [resInsert] = await connection.query(
    `INSERT INTO respuestas_ia (consulta_id, respuesta, pasos)
     VALUES (?, ?, ?)`,
    [consultaId, solucionSugerida, JSON.stringify(pasos)],
  );

  const respuestaId = resInsert.insertId;

  for (const fuente of fuentes) {
    const similitud = Number(Math.min(1, Math.max(0, Number(fuente.similitud || 0))).toFixed(4));
    await connection.query(
      `INSERT INTO fuentes_respuesta (respuesta_id, articulo_id, similitud)
       VALUES (?, ?, ?)`,
      [respuestaId, fuente.articulo_id, similitud],
    );
  }

  await connection.query(
    `UPDATE consultas_ia
     SET estado = 'Respondida', detalle_error = NULL
     WHERE id = ?`,
    [consultaId],
  );

  return respuestaId;
}
