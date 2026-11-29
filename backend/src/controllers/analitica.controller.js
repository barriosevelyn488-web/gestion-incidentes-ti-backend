// [Evelyn · T30 · Controlador de analítica (Ind 1, 2, 4, 7 y resumen)]
import {
  obtenerPorCategoria,
  obtenerPorPeriodo,
  obtenerPorPrioridad,
  obtenerResumenAnalitica,
  obtenerTasaResolucion,
} from '../services/analitica.service.js';
import { parseFiltros } from '../utils/filtros.js';
import { responderOk } from '../utils/response.js';

export async function getResumen(req, res) {
  const params4 = req.filtrosAnalitica || parseFiltros(req.query);
  const data = await obtenerResumenAnalitica(params4);
  return responderOk(res, data);
}

export async function getPorPeriodo(req, res) {
  const params4 = req.filtrosAnalitica || parseFiltros(req.query);
  const { data, meta } = await obtenerPorPeriodo(params4);
  return responderOk(res, data, meta);
}

export async function getPorCategoria(req, res) {
  const params4 = req.filtrosAnalitica || parseFiltros(req.query);
  const data = await obtenerPorCategoria(params4);
  return responderOk(res, data);
}

export async function getTasaResolucion(req, res) {
  const params4 = req.filtrosAnalitica || parseFiltros(req.query);
  const data = await obtenerTasaResolucion(params4);
  return responderOk(res, data);
}

export async function getPorPrioridad(req, res) {
  const params4 = req.filtrosAnalitica || parseFiltros(req.query);
  const data = await obtenerPorPrioridad(params4);
  return responderOk(res, data);
}
