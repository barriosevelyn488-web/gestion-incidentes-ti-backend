// [Evelyn · T28·T29 · SQL de consultas_ia, validación de fuentes y reindexación]
import { pool } from '../config/db.js';

export const MENSAJE_SIN_RESULTADOS =
  'No hay artículos verificados con relevancia suficiente para este incidente. Se recomienda escalar y documentar la solución.';
export const MENSAJE_ERROR_IA =
  'El servicio de asistencia no está disponible en este momento. Intente nuevamente.';

function formatearFechaIso(valor) {
  return valor ? String(valor).replace(' ', 'T') : null;
}

function parsearPasosSeguro(pasosRaw) {
  if (Array.isArray(pasosRaw)) return pasosRaw;
  if (!pasosRaw) return [];
  try {
    const parsed = JSON.parse(pasosRaw);
    return Array.isArray(parsed) ? parsed : [String(parsed)];
  } catch {
    return [String(pasosRaw)];
  }
}

function mensajePorEstado(estado) {
  if (estado === 'Sin resultados') return MENSAJE_SIN_RESULTADOS;
  if (estado === 'Error') return MENSAJE_ERROR_IA;
  return null;
}

export async function crearConsultaPendiente(incidenteId, pregunta) {
  const [result] = await pool.query(
    `INSERT INTO consultas_ia (incidente_id, pregunta, estado)
     VALUES (?, ?, 'Pendiente')`,
    [incidenteId, pregunta],
  );
  return result.insertId;
}

export async function actualizarEstadoConsulta(consultaId, estado, detalleError = null) {
  const detalleRecortado = detalleError ? String(detalleError).slice(0, 500) : null;
  await pool.query(
    `UPDATE consultas_ia
     SET estado = ?, detalle_error = ?
     WHERE id = ?`,
    [estado, detalleRecortado, consultaId],
  );
}

/**
 * Regla de negocio obligatoria: solo artículos que existan en MySQL, estén 'Activo'
 * y tengan verificado = 1 pueden emplearse como fuentes válidas.
 */
export async function filtrarArticulosActivosVerificados(ids = []) {
  const idsLimpios = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  if (idsLimpios.length === 0) return new Map();

  const placeholders = idsLimpios.map(() => '?').join(', ');
  const [rows] = await pool.query(
    `SELECT id, titulo
     FROM articulos_conocimiento
     WHERE id IN (${placeholders})
       AND estado = 'Activo'
       AND verificado = 1`,
    idsLimpios,
  );

  return new Map(rows.map((r) => [Number(r.id), r.titulo]));
}

export async function listarArticulosParaReindexacion() {
  const [rows] = await pool.query(
    `SELECT
       a.id,
       a.titulo,
       a.problema,
       a.sintomas,
       a.causa,
       a.solucion,
       COALESCE(c.nombre, 'General') AS categoria,
       a.estado,
       a.verificado
     FROM articulos_conocimiento a
     LEFT JOIN categorias c ON c.id = a.categoria_id
     ORDER BY a.id ASC`,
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

export async function marcarArticulosActivosComoIndexados() {
  await pool.query(
    `UPDATE articulos_conocimiento
     SET indexado_en = NOW()
     WHERE estado = 'Activo' AND verificado = 1`,
  );
}

async function armarObjetosConsulta(consultasRows) {
  if (consultasRows.length === 0) return [];

  const consultaIds = consultasRows.map((c) => c.consulta_id);
  const phConsultas = consultaIds.map(() => '?').join(', ');

  const [respuestasRows] = await pool.query(
    `SELECT id, consulta_id, respuesta, pasos, fecha_respuesta
     FROM respuestas_ia
     WHERE consulta_id IN (${phConsultas})`,
    consultaIds,
  );

  const respuestaPorConsulta = new Map();
  const respuestaIds = [];
  for (const r of respuestasRows) {
    respuestaPorConsulta.set(r.consulta_id, r);
    respuestaIds.push(r.id);
  }

  const fuentesPorRespuesta = new Map();
  const calificacionPorRespuesta = new Map();

  if (respuestaIds.length > 0) {
    const phRespuestas = respuestaIds.map(() => '?').join(', ');

    const [fuentesRows] = await pool.query(
      `SELECT
         fr.respuesta_id,
         fr.articulo_id,
         a.titulo,
         fr.similitud
       FROM fuentes_respuesta fr
       INNER JOIN articulos_conocimiento a ON a.id = fr.articulo_id
       WHERE fr.respuesta_id IN (${phRespuestas})
       ORDER BY fr.similitud DESC`,
      respuestaIds,
    );

    for (const f of fuentesRows) {
      if (!fuentesPorRespuesta.has(f.respuesta_id)) {
        fuentesPorRespuesta.set(f.respuesta_id, []);
      }
      fuentesPorRespuesta.get(f.respuesta_id).push({
        articulo_id: f.articulo_id,
        titulo: f.titulo,
        similitud: Number(f.similitud),
      });
    }

    const [califRows] = await pool.query(
      `SELECT id, respuesta_id, puntuacion, comentario, fecha_calificacion
       FROM calificaciones
       WHERE respuesta_id IN (${phRespuestas})`,
      respuestaIds,
    );

    for (const cal of califRows) {
      calificacionPorRespuesta.set(cal.respuesta_id, {
        id: cal.id,
        respuesta_id: cal.respuesta_id,
        puntuacion: Number(cal.puntuacion),
        comentario: cal.comentario,
        fecha_calificacion: formatearFechaIso(cal.fecha_calificacion),
      });
    }
  }

  return consultasRows.map((c) => {
    const r = respuestaPorConsulta.get(c.consulta_id) || null;
    return {
      consulta_id: c.consulta_id,
      incidente_id: c.incidente_id,
      estado: c.estado,
      pregunta: c.pregunta,
      fecha_consulta: formatearFechaIso(c.fecha_consulta),
      respuesta: r
        ? {
            id: r.id,
            solucion_sugerida: r.respuesta,
            pasos: parsearPasosSeguro(r.pasos),
            fecha_respuesta: formatearFechaIso(r.fecha_respuesta),
          }
        : null,
      fuentes: r ? fuentesPorRespuesta.get(r.id) || [] : [],
      calificacion: r ? calificacionPorRespuesta.get(r.id) || null : null,
      mensaje: mensajePorEstado(c.estado),
    };
  });
}

export async function obtenerConsultaCompletaPorId(consultaId) {
  const [rows] = await pool.query(
    `SELECT
       id AS consulta_id,
       incidente_id,
       pregunta,
       fecha_consulta,
       estado
     FROM consultas_ia
     WHERE id = ?
     LIMIT 1`,
    [consultaId],
  );
  const armadas = await armarObjetosConsulta(rows);
  return armadas[0] || null;
}

export async function listarConsultasPorIncidente(incidenteId) {
  const [rows] = await pool.query(
    `SELECT
       id AS consulta_id,
       incidente_id,
       pregunta,
       fecha_consulta,
       estado
     FROM consultas_ia
     WHERE incidente_id = ?
     ORDER BY fecha_consulta DESC, id DESC`,
    [incidenteId],
  );
  return armarObjetosConsulta(rows);
}
