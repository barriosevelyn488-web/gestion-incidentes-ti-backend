// [Majo · T31 · Controlador de analítica: Ind 3, 5 y 6]
import {
  obtenerCategoriaRecurrente,
  obtenerTendencia,
  obtenerTiempoResolucion,
} from '../services/tendencias.service.js';
import { responderOk } from '../utils/response.js';

export async function getTendencia(req, res) {
  const granularidad = req.query.granularidad || 'semana';
  return responderOk(res, await obtenerTendencia(req.filtrosAnalitica, granularidad));
}

export async function getTiempoResolucion(req, res) {
  return responderOk(res, await obtenerTiempoResolucion(req.filtrosAnalitica));
}

export async function getCategoriaRecurrente(req, res) {
  return responderOk(res, await obtenerCategoriaRecurrente(req.filtrosAnalitica));
}
