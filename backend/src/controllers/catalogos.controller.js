// [Evelyn · T15 · Controlador de catálogos]
import { obtenerCategorias, obtenerUsuarios } from '../services/catalogos.service.js';
import { responderOk } from '../utils/response.js';

export async function getCategorias(_req, res) {
  const categorias = await obtenerCategorias();
  return responderOk(res, categorias);
}

export async function getUsuarios(_req, res) {
  const usuarios = await obtenerUsuarios();
  return responderOk(res, usuarios);
}
