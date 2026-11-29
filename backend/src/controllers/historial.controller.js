// [Evelyn · T29 · Controlador de historial de consultas IA y calificaciones]
import {
  calificarRespuestaIa,
  obtenerDetalleConsulta,
  obtenerHistorialPorIncidente,
} from '../services/historial.service.js';
import { responderOk } from '../utils/response.js';

export async function getConsultasDeIncidente(req, res) {
  const consultas = await obtenerHistorialPorIncidente(Number(req.params.id));
  return responderOk(res, consultas);
}

export async function getConsultaPorId(req, res) {
  const consulta = await obtenerDetalleConsulta(Number(req.params.id));
  return responderOk(res, consulta);
}

export async function postCalificacionRespuesta(req, res) {
  const calificacion = await calificarRespuestaIa(Number(req.params.id), req.body);
  return responderOk(res, calificacion, undefined, 201);
}
