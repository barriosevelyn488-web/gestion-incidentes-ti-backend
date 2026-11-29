// [Majo · T16·T19 · Rutas de la base de conocimiento montadas en /api/articulos]
// POST /api/articulos/reindexar vive en asistencia.routes.js (Evelyn).
import { Router } from 'express';
import {
  getArticuloPorId,
  getArticulos,
  patchEstadoArticulo,
  postArticulo,
  putArticulo,
} from '../controllers/articulos.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarArticulo,
  validarEdicionArticulo,
  validarEstadoArticulo,
  validarIdArticulo,
  validarListadoArticulos,
} from '../validators/articulos.validator.js';

const router = Router();

router.get('/', validarListadoArticulos, validarCampos, getArticulos);
router.get('/:id', validarIdArticulo, validarCampos, getArticuloPorId);
router.post('/', validarArticulo, validarCampos, postArticulo);
router.put('/:id', validarEdicionArticulo, validarCampos, putArticulo);
router.patch('/:id/estado', validarEstadoArticulo, validarCampos, patchEstadoArticulo);

export default router;
