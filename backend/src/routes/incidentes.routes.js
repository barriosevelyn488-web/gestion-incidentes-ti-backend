// Autora: Evelyn Barrios
import { Router } from 'express';
import { incidentesController } from '../controllers/incidentes.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarActualizarIncidente,
  validarComentario,
  validarCrearIncidente,
  validarEstadoIncidente,
  validarIdIncidente,
  validarListadoIncidentes,
  validarRadar,
  validarTablero,
} from '../validators/incidentes.validator.js';

const router = Router();

router.get('/', requireAuth, validarListadoIncidentes, validarCampos, incidentesController.getIncidentes);

// Kanban y radar van antes de /:id para que el parámetro no los capture.
router.get('/tablero', requireAuth, validarTablero, validarCampos, incidentesController.getTablero);
router.get('/radar', requireAuth, validarRadar, validarCampos, incidentesController.getRadar);

router.get('/:id', requireAuth, validarIdIncidente, validarCampos, incidentesController.getIncidentePorId);
router.post('/', requireAuth, validarCrearIncidente, validarCampos, incidentesController.postIncidente);
router.put('/:id', requireAuth, validarActualizarIncidente, validarCampos, incidentesController.putIncidente);
router.delete('/:id', requireAuth, validarIdIncidente, validarCampos, incidentesController.deleteIncidente);

// Dueño o admin; las reglas por rol están en utils/transiciones.js.
router.patch(
  '/:id/estado',
  requireAuth,
  validarEstadoIncidente,
  validarCampos,
  incidentesController.patchEstadoIncidente
);
router.get('/:id/eventos', requireAuth, validarIdIncidente, validarCampos, incidentesController.getEventos);
router.post('/:id/comentarios', requireAuth, validarComentario, validarCampos, incidentesController.postComentario);

export default router;
