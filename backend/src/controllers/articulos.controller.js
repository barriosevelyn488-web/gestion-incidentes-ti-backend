// [Majo · T16·T19 · Controlador REST de la base de conocimiento (RF02/RF03)]
import {
  cambiarEstadoArticulo,
  consultarArticulos,
  crearArticulo,
  editarArticulo,
  obtenerArticulo,
} from '../services/articulos.service.js';
import { responderOk } from '../utils/response.js';

export async function getArticulos(req, res) {
  return responderOk(res, await consultarArticulos(req.query));
}

export async function getArticuloPorId(req, res) {
  return responderOk(res, await obtenerArticulo(Number(req.params.id)));
}

const responderSincronizado = (res, { articulo, indexacion }, status = 200) =>
  responderOk(res, articulo, { indexacion }, status);

export async function postArticulo(req, res) {
  return responderSincronizado(res, await crearArticulo(req.body), 201);
}

export async function putArticulo(req, res) {
  return responderSincronizado(res, await editarArticulo(Number(req.params.id), req.body));
}

export async function patchEstadoArticulo(req, res) {
  return responderSincronizado(res, await cambiarEstadoArticulo(Number(req.params.id), req.body));
}
