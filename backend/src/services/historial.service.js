// [Evelyn · T29 · Servicio de historial de asistencias y calificación de utilidad (RF08)]
import {
  buscarCalificacionPorRespuestaId,
  insertarCalificacion,
} from '../models/calificacion.model.js';
import {
  listarConsultasPorIncidente,
  obtenerConsultaCompletaPorId,
} from '../models/consulta.model.js';
import { buscarIncidentePorId } from '../models/incidente.model.js';
import { buscarRespuestaPorId } from '../models/respuesta.model.js';
import { AppError } from '../utils/AppError.js';

export async function obtenerHistorialPorIncidente(incidenteId) {
  const incidente = await buscarIncidentePorId(incidenteId);
  if (!incidente) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró el incidente #${incidenteId}`);
  }
  return listarConsultasPorIncidente(incidenteId);
}

export async function obtenerDetalleConsulta(consultaId) {
  const consulta = await obtenerConsultaCompletaPorId(consultaId);
  if (!consulta) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró la consulta IA #${consultaId}`);
  }
  return consulta;
}

export async function calificarRespuestaIa(respuestaId, { puntuacion, comentario }) {
  const respuesta = await buscarRespuestaPorId(respuestaId);
  if (!respuesta) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró la respuesta IA #${respuestaId}`);
  }

  const yaCalificada = await buscarCalificacionPorRespuestaId(respuestaId);
  if (yaCalificada) {
    throw new AppError(409, 'CONFLICT', 'Esta respuesta de IA ya fue calificada anteriormente');
  }

  return insertarCalificacion({
    respuestaId,
    puntuacion,
    comentario: comentario ? String(comentario).trim() : null,
  });
}
