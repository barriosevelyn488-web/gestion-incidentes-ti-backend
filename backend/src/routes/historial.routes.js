// Autora: Evelyn Barrios
import { Router } from 'express';
import { historialController } from '../controllers/historial.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarCalificacionRespuesta, validarIdParam } from '../validators/historial.validator.js';

const router = Router();

router.get('/incidentes/:id/consultas', validarIdParam, validarCampos, historialController.getHistorialIncidente);
router.get('/consultas/:id', validarIdParam, validarCampos, historialController.getDetalleConsulta);
router.post(
  '/respuestas/:id/calificacion',
  validarCalificacionRespuesta,
  validarCampos,
  historialController.postCalificacion
);

export default router;
