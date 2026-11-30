// [Majo · T16·T19 · Rutas de la base de conocimiento montadas en /api/articulos]
// POST /api/articulos/reindexar vive en asistencia.routes.js (Evelyn).
import { Router } from 'express';
import { articulosController } from '../controllers/articulos.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarArticulo,
  validarEdicionArticulo,
  validarEstadoArticulo,
  validarIdArticulo,
  validarListadoArticulos,
} from '../validators/articulos.validator.js';

const router = Router();

router.get('/', validarListadoArticulos, validarCampos, articulosController.getArticulos);
router.get('/:id', validarIdArticulo, validarCampos, articulosController.getArticuloPorId);
router.post('/', validarArticulo, validarCampos, articulosController.postArticulo);
router.put('/:id', validarEdicionArticulo, validarCampos, articulosController.putArticulo);
router.patch('/:id/estado', validarEstadoArticulo, validarCampos, articulosController.patchEstadoArticulo);

export default router;
