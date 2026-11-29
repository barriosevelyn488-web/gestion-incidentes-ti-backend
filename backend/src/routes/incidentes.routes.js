// [Evelyn · T14·T15 · Rutas de incidentes montadas en /api/incidentes]
import { Router } from 'express';
import {
  getIncidentePorId,
  getIncidentes,
  patchEstadoIncidente,
  postIncidente,
} from '../controllers/incidentes.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarCrearIncidente,
  validarEstadoIncidente,
  validarIdIncidente,
  validarListadoIncidentes,
} from '../validators/incidentes.validator.js';

const router = Router();

router.get('/', validarListadoIncidentes, validarCampos, getIncidentes);
router.get('/:id', validarIdIncidente, validarCampos, getIncidentePorId);
router.post('/', validarCrearIncidente, validarCampos, postIncidente);
router.patch('/:id/estado', validarEstadoIncidente, validarCampos, patchEstadoIncidente);

export default router;
