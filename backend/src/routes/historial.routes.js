// Autora: Evelyn Barrios
import { Router } from 'express';
import { historialController } from '../controllers/historial.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarCalificacionRespuesta, validarIdParam } from '../validators/historial.validator.js';

const router = Router();

router.get('/incidentes/:id/consultas', requireAuth, validarIdParam, validarCampos, historialController.getHistorialIncidente);
router.get('/consultas/:id', requireAuth, validarIdParam, validarCampos, historialController.getDetalleConsulta);
router.post(
  '/respuestas/:id/calificacion',
  requireAuth,
  validarCalificacionRespuesta,
  validarCampos,
  historialController.postCalificacion
);

export default router;
