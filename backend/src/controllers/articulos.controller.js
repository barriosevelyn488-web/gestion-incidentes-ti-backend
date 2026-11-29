// [Majo · T16 · Controlador REST de la base de conocimiento (RF02)]
import {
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

export async function postArticulo(req, res) {
  return responderOk(res, await crearArticulo(req.body), undefined, 201);
}

export async function putArticulo(req, res) {
  return responderOk(res, await editarArticulo(Number(req.params.id), req.body));
}
