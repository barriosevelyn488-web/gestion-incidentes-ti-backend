// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';

export const MENSAJE_SIN_RESULTADOS =
  'No hay artículos verificados con relevancia suficiente para este incidente. Se recomienda escalar y documentar la solución.';
export const MENSAJE_ERROR_IA =
  'El servicio de asistencia no está disponible en este momento. Intente nuevamente.';

export class ConsultaModel extends BaseModel {
  formatearFecha(valor) {
    return valor ? String(valor).replace(' ', 'T') : null;
  }

  leerPasos(pasos) {
    if (Array.isArray(pasos)) return pasos;
    if (!pasos) return [];
    try {
      const lista = JSON.parse(pasos);
      return Array.isArray(lista) ? lista : [String(lista)];
    } catch {
      return [String(pasos)];
    }
  }

  mensajeSegunEstado(estado) {
    if (estado === 'Sin resultados') return MENSAJE_SIN_RESULTADOS;
    if (estado === 'Error') return MENSAJE_ERROR_IA;
    return null;
  }

  async crearPendiente(incidenteId, pregunta) {
    const [result] = await this.query(
      "INSERT INTO consultas_ia (incidente_id, pregunta, estado) VALUES (?, ?, 'Pendiente')",
      [incidenteId, pregunta]
    );
    return result.insertId;
  }

  async actualizarEstado(consultaId, estado, detalleError = null) {
    const detalle = detalleError ? String(detalleError).slice(0, 500) : null;
    await this.query(
      'UPDATE consultas_ia SET estado = ?, detalle_error = ? WHERE id = ?',
      [estado, detalle, consultaId]
    );
  }

  async buscarArticulosValidos(ids = []) {
    const idsValidos = ids.map(Number).filter((id) => Number.isInteger(id) && id > 0);
    if (idsValidos.length === 0) return [];

    const signos = idsValidos.map(() => '?').join(', ');
    const [rows] = await this.query(
      `SELECT id, titulo
       FROM articulos_conocimiento
       WHERE id IN (${signos}) AND estado = 'Activo' AND verificado = 1`,
      idsValidos
    );
    return rows;
  }

  async listarArticulosParaReindexar() {
    const [rows] = await this.query(
      `SELECT
         a.id,
         a.titulo,
         a.problema,
         a.sintomas,
         a.causa,
         a.solucion,
         IFNULL(c.nombre, 'General') AS categoria,
         a.estado,
         a.verificado
       FROM articulos_conocimiento a
       LEFT JOIN categorias c ON a.categoria_id = c.id
       ORDER BY a.id ASC`
    );

    return rows.map((r) => ({
      id: r.id,
      titulo: r.titulo,
      problema: r.problema,
      sintomas: r.sintomas,
      causa: r.causa,
      solucion: r.solucion,
      categoria: r.categoria,
      estado: r.estado,
      verificado: Boolean(r.verificado),
    }));
  }

  async marcarActivosComoIndexados() {
    await this.query(
      `UPDATE articulos_conocimiento
       SET indexado_en = CASE
         WHEN estado = 'Activo' AND verificado = 1 THEN NOW()
         ELSE NULL
       END`
    );
  }

  async armarConsultaCompleta(fila) {
    const [respRows] = await this.query(
      'SELECT id, respuesta, pasos, fecha_respuesta FROM respuestas_ia WHERE consulta_id = ? LIMIT 1',
      [fila.consulta_id]
    );
    const resp = respRows[0] || null;

    let fuentes = [];
    let calificacion = null;

    if (resp) {
      const [fuentesRows] = await this.query(
        `SELECT fr.articulo_id, a.titulo, fr.similitud
         FROM fuentes_respuesta fr
         JOIN articulos_conocimiento a ON fr.articulo_id = a.id
         WHERE fr.respuesta_id = ?
         ORDER BY fr.similitud DESC`,
        [resp.id]
      );

      fuentes = fuentesRows.map((f) => ({
        articulo_id: f.articulo_id,
        titulo: f.titulo,
        similitud: Number(f.similitud),
      }));

      const [califRows] = await this.query(
        'SELECT id, respuesta_id, puntuacion, comentario, fecha_calificacion FROM calificaciones WHERE respuesta_id = ? LIMIT 1',
        [resp.id]
      );

      if (califRows[0]) {
        calificacion = {
          id: califRows[0].id,
          respuesta_id: califRows[0].respuesta_id,
          puntuacion: Number(califRows[0].puntuacion),
          comentario: califRows[0].comentario,
          fecha_calificacion: this.formatearFecha(califRows[0].fecha_calificacion),
        };
      }
    }

    return {
      consulta_id: fila.consulta_id,
      incidente_id: fila.incidente_id,
      estado: fila.estado,
      pregunta: fila.pregunta,
      fecha_consulta: this.formatearFecha(fila.fecha_consulta),
      respuesta: resp
        ? {
            id: resp.id,
            solucion_sugerida: resp.respuesta,
            pasos: this.leerPasos(resp.pasos),
            fecha_respuesta: this.formatearFecha(resp.fecha_respuesta),
          }
        : null,
      fuentes,
      calificacion,
      mensaje: this.mensajeSegunEstado(fila.estado),
    };
  }

  async obtenerPorId(consultaId) {
    const [rows] = await this.query(
      `SELECT id AS consulta_id, incidente_id, pregunta, fecha_consulta, estado
       FROM consultas_ia
       WHERE id = ?
       LIMIT 1`,
      [consultaId]
    );
    if (!rows[0]) return null;
    return this.armarConsultaCompleta(rows[0]);
  }

  /**
   * Historial de asistencias de todos los tickets (vista "Historial" del usuario).
   * Con usuarioId filtra a los tickets de esa persona. Una fila por consulta, de la más reciente a la más antigua.
   */
  async listarHistorial({ usuarioId = null, limit = 50 } = {}) {
    const where = usuarioId ? 'WHERE i.usuario_id = ?' : '';
    const params = usuarioId ? [usuarioId, limit] : [limit];
    const [rows] = await this.query(
      `SELECT
         c.id AS consulta_id,
         c.incidente_id,
         i.titulo AS incidente_titulo,
         c.pregunta,
         c.fecha_consulta,
         c.estado,
         r.id AS respuesta_id,
         cal.puntuacion
       FROM consultas_ia c
       JOIN incidentes i ON c.incidente_id = i.id
       LEFT JOIN respuestas_ia r ON r.consulta_id = c.id
       LEFT JOIN calificaciones cal ON cal.respuesta_id = r.id
       ${where}
       ORDER BY c.fecha_consulta DESC, c.id DESC
       LIMIT ?`,
      params
    );
    return rows.map((fila) => ({
      consulta_id: fila.consulta_id,
      incidente: { id: fila.incidente_id, titulo: fila.incidente_titulo },
      pregunta: fila.pregunta,
      fecha_consulta: fila.fecha_consulta ? String(fila.fecha_consulta).replace(' ', 'T') : null,
      estado: fila.estado,
      respuesta_id: fila.respuesta_id || null,
      puntuacion: fila.puntuacion ?? null,
    }));
  }

  async listarPorIncidente(incidenteId) {
    const [rows] = await this.query(
      `SELECT id AS consulta_id, incidente_id, pregunta, fecha_consulta, estado
       FROM consultas_ia
       WHERE incidente_id = ?
       ORDER BY fecha_consulta DESC, id DESC`,
      [incidenteId]
    );

    const resultado = [];
    for (const fila of rows) {
      resultado.push(await this.armarConsultaCompleta(fila));
    }
    return resultado;
  }
}

export const consultaModel = new ConsultaModel();
export default ConsultaModel;
