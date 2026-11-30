// Autora: Evelyn Barrios
import { Router } from 'express';
import { incidentesController } from '../controllers/incidentes.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarCrearIncidente,
  validarEstadoIncidente,
  validarIdIncidente,
  validarListadoIncidentes,
} from '../validators/incidentes.validator.js';

const router = Router();

router.get('/', validarListadoIncidentes, validarCampos, incidentesController.getIncidentes);
router.get('/:id', validarIdIncidente, validarCampos, incidentesController.getIncidentePorId);
router.post('/', validarCrearIncidente, validarCampos, incidentesController.postIncidente);
router.patch('/:id/estado', validarEstadoIncidente, validarCampos, incidentesController.patchEstadoIncidente);

export default router;
