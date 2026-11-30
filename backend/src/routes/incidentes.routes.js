// Autora: Evelyn Barrios
import { Router } from 'express';
import { incidentesController } from '../controllers/incidentes.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/roles.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarCrearIncidente,
  validarEstadoIncidente,
  validarIdIncidente,
  validarListadoIncidentes,
} from '../validators/incidentes.validator.js';

const router = Router();

router.get('/', requireAuth, validarListadoIncidentes, validarCampos, incidentesController.getIncidentes);
router.get('/:id', requireAuth, validarIdIncidente, validarCampos, incidentesController.getIncidentePorId);
router.post('/', requireAuth, validarCrearIncidente, validarCampos, incidentesController.postIncidente);
router.patch(
  '/:id/estado',
  requireAuth,
  requireAdmin,
  validarEstadoIncidente,
  validarCampos,
  incidentesController.patchEstadoIncidente
);

export default router;
