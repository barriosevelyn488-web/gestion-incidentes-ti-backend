// [Evelyn · T18·T28 · Controlador de asistencia RAG y reindexación masiva]
import {
  ejecutarReindexacionMasiva,
  solicitarAsistenciaRag,
} from '../services/asistencia.service.js';
import { responderOk } from '../utils/response.js';

export async function postAsistenciaIncidente(req, res) {
  const resultado = await solicitarAsistenciaRag(Number(req.params.id), req.body);
  return responderOk(res, resultado, undefined, 201);
}

export async function postReindexarConocimiento(_req, res) {
  const resumen = await ejecutarReindexacionMasiva();
  return responderOk(res, resumen, undefined, 200);
}
