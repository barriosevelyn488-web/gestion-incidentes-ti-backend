// [Evelyn · T14·T15 · Controlador REST de incidentes (RF01)]
import {
  cambiarEstadoIncidente,
  listarIncidentes,
  obtenerDetalleIncidente,
  registrarIncidente,
} from '../services/incidentes.service.js';
import { responderOk } from '../utils/response.js';

export async function getIncidentes(req, res) {
  const { data, meta } = await listarIncidentes(req.query);
  return responderOk(res, data, meta, 200);
}

export async function getIncidentePorId(req, res) {
  const incidente = await obtenerDetalleIncidente(Number(req.params.id));
  return responderOk(res, incidente);
}

export async function postIncidente(req, res) {
  const creado = await registrarIncidente(req.body);
  return responderOk(res, creado, undefined, 201);
}

export async function patchEstadoIncidente(req, res) {
  const actualizado = await cambiarEstadoIncidente(Number(req.params.id), req.body.estado);
  return responderOk(res, actualizado);
}
