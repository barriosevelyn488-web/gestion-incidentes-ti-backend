// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';

export class RespuestaModel extends BaseModel {
  async guardarRespuestaConFuentes({ consultaId, textoRespuesta, pasos, fuentes }) {
    return this.transaction(async (connection) => {
      const [resInsert] = await connection.query(
        'INSERT INTO respuestas_ia (consulta_id, respuesta, pasos) VALUES (?, ?, ?)',
        [consultaId, textoRespuesta, JSON.stringify(pasos)]
      );
      const respuestaId = resInsert.insertId;

      for (const fuente of fuentes) {
        await connection.query(
          'INSERT INTO fuentes_respuesta (respuesta_id, articulo_id, similitud) VALUES (?, ?, ?)',
          [respuestaId, fuente.articulo_id, fuente.similitud]
        );
      }

      await connection.query(
        "UPDATE consultas_ia SET estado = 'Respondida', detalle_error = NULL WHERE id = ?",
        [consultaId]
      );

      return respuestaId;
    });
  }
}

export const respuestaModel = new RespuestaModel();
export default RespuestaModel;
